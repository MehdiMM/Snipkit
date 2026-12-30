package main

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

func TestUpdate(t *testing.T) {
	home := t.TempDir()
	root := filepath.Join(home, "Adobe", "CEP", "extensions")
	dest := filepath.Join(root, folder)
	if e := install(home, verify); e != nil {
		t.Fatal(e)
	}
	old := filepath.Join(root, "old-copy")
	os.Rename(dest, old)
	other := filepath.Join(root, "another-panel")
	os.Mkdir(other, 0755)
	marker := filepath.Join(old, "obsolete.py")
	os.WriteFile(marker, []byte("old"), 0644)
	if e := install(home, func(string, map[string][32]byte) error { return errors.New("test") }); e == nil {
		t.Fatal("failure expected")
	}
	if !ours(old) {
		t.Fatal("rollback")
	}
	if e := install(home, verify); e != nil {
		t.Fatal(e)
	}
	if _, e := os.Stat(old); !os.IsNotExist(e) {
		t.Fatal("old still present")
	}
	if !ours(dest) {
		t.Fatal("missing new panel")
	}
	if _, e := os.Stat(other); e != nil {
		t.Fatal("unrelated panel removed")
	}
	if e := install(home, verify); e != nil {
		t.Fatal(e)
	}
}
