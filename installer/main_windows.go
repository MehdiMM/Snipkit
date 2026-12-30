package main

import (
	"os"
	"syscall"
	"unsafe"
)

func dialog(message string, flags uintptr) uintptr {
	title, _ := syscall.UTF16PtrFromString("Snipkit 1.4.2  |  Premiere Pro")
	content, _ := syscall.UTF16PtrFromString(message)
	r, _, _ := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(content)), uintptr(unsafe.Pointer(title)), flags)
	return r
}
func main() {
	if dialog("ابتدا پریمیر را ببندید. نسخه قبلی افزونه برای این کاربر حذف و نسخه آفلاین نصب می‌شود.\n\nClose Premiere first. Replace previous Snipkit panels for this Windows user and install the offline version?", 0x41) != 1 {
		return
	}
	if e := install(os.Getenv("APPDATA"), verify); e != nil {
		dialog("Installation error. Close Premiere and try again.\n\n"+e.Error(), 0x10)
		os.Exit(1)
	}
	dialog("نصب انجام شد. پریمیر را دوباره باز کنید.\n\nOpen Premiere and choose Window → Extensions → Snipkit.", 0x40)
}
