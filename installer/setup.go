package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	_ "embed"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

//go:embed panel.zxp
var payload []byte

const folder = "studio.snipkit.panel"

type manifest struct {
	XMLName xml.Name `xml:"ExtensionManifest"`
	Bundle  string   `xml:"ExtensionBundleId,attr"`
	Items   []struct {
		ID string `xml:"Id,attr"`
	} `xml:"ExtensionList>Extension"`
}

func ours(dir string) bool {
	b, e := os.ReadFile(filepath.Join(dir, "CSXS", "manifest.xml"))
	var m manifest
	return e == nil && xml.Unmarshal(b, &m) == nil && m.Bundle == "studio.snipkit" && len(m.Items) == 1 && m.Items[0].ID == folder
}
func extract(dir string) (map[string][32]byte, error) {
	z, err := zip.NewReader(bytes.NewReader(payload), int64(len(payload)))
	if err != nil {
		return nil, err
	}
	hashes := map[string][32]byte{}
	for _, f := range z.File {
		if f.FileInfo().IsDir() {
			continue
		}
		name := filepath.FromSlash(f.Name)
		if !filepath.IsLocal(name) || !f.Mode().IsRegular() {
			return nil, errors.New("Invalid panel file")
		}
		dest := filepath.Join(dir, name)
		if err = os.MkdirAll(filepath.Dir(dest), 0755); err != nil {
			return nil, err
		}
		stream, e := f.Open()
		if e != nil {
			return nil, e
		}
		buf, e := io.ReadAll(stream)
		stream.Close()
		if e != nil {
			return nil, e
		}
		if e = os.WriteFile(dest, buf, 0644); e != nil {
			return nil, e
		}
		hashes[name] = sha256.Sum256(buf)
	}
	if !ours(dir) {
		return nil, errors.New("Invalid Snipkit manifest")
	}
	return hashes, nil
}
func verify(dir string, hashes map[string][32]byte) error {
	for name, h := range hashes {
		data, e := os.ReadFile(filepath.Join(dir, name))
		if e != nil {
			return e
		}
		if sha256.Sum256(data) != h {
			return fmt.Errorf("File check failed for %s", name)
		}
	}
	return nil
}
func install(appdata string, check func(string, map[string][32]byte) error) (err error) {
	if !filepath.IsAbs(appdata) {
		return errors.New("Missing user application directory")
	}
	parent := filepath.Join(appdata, "Adobe", "CEP")
	root := filepath.Join(parent, "extensions")
	if err = os.MkdirAll(root, 0755); err != nil {
		return
	}
	dest := filepath.Join(root, folder)
	entries, e := os.ReadDir(root)
	if e != nil {
		return e
	}
	var old []string
	for _, entry := range entries {
		d := filepath.Join(root, entry.Name())
		if entry.IsDir() && entry.Type()&os.ModeSymlink == 0 && ours(d) {
			old = append(old, d)
		} else if strings.EqualFold(entry.Name(), folder) {
			return errors.New("Destination is not a verified Snipkit folder. No files were replaced.")
		}
	}
	temp, e := os.MkdirTemp(parent, ".snipkit-")
	if e != nil {
		return e
	}
	keep := false
	defer func() {
		if !keep {
			if e := os.RemoveAll(temp); e != nil {
				err = errors.Join(err, e)
			}
		}
	}()
	stage := filepath.Join(temp, "ready")
	hashes, e := extract(stage)
	if e != nil {
		return e
	}
	moved := 0
	placed := false
	backup := func(i int) string { return filepath.Join(temp, fmt.Sprintf("old-%d", i)) }
	defer func() {
		if err == nil {
			return
		}
		if placed {
			if e := os.Rename(dest, stage); e != nil {
				keep = true
				err = errors.Join(err, e)
			}
		}
		for i := moved - 1; i >= 0; i-- {
			if e := os.Rename(backup(i), old[i]); e != nil {
				keep = true
				err = errors.Join(err, e)
			}
		}
		if keep {
			err = fmt.Errorf("%w. Recovery folder: %s", err, temp)
		}
	}()
	for i, d := range old {
		if err = os.Rename(d, backup(i)); err != nil {
			return
		}
		moved++
	}
	if err = os.Rename(stage, dest); err != nil {
		return
	}
	placed = true
	err = check(dest, hashes)
	return
}
