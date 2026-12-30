# Snipkit changelog

[Download the Premiere plugin](https://github.com/MehdiMM/Snipkit/releases/download/v1.4.2/Snipkit-Setup.exe) · [Back to the guide](README.md)

Versions before 1.4.2 were shared as local builds. This history records those builds as well as the first public GitHub release.

## [Desktop 1.0.0](https://github.com/MehdiMM/Snipkit/releases/tag/desktop-v1.0.0) · Windows and macOS

- Added standalone installers and portable ZIPs for Windows x64 and Mac (Apple silicon and Intel).
- Added local captions, speaker colors, editable transcripts, SRT export and highlight XML playback markers.
- Added captioned video export with original framing or a centered 9:16 crop.

<div dir="rtl">

حالا بدون پریمیر هم می‌تونی روی مک و ویندوز زیرنویس بسازی، قسمت‌های جذاب ویدیو رو علامت بزنی و خروجی استوری بگیری. هر دو نسخه پرتابل هم دارن.

</div>

## 1.4.2 · Dialogue-only captions

- Removed speaker names and numbers from exported SRT text, Premiere subtitle tracks and the transcript in the AI prompt. Speaker badges stay in the panel.
- Preserved optional speaker colors on SRT reimport. Plain and colored exports of the same dialogue share a marker source ID.
- Kept compatibility with earlier labeled SRTs and matching legacy XML IDs.

<div dir="rtl">از این نسخه فقط حرف‌های گوینده‌ها توی زیرنویس میاد. رنگ‌ها اختیاری‌ان و شماره‌ها رو هنوز توی پنل می‌بینی.</div>

## 1.4.1 · Story resize fix

- Preserved pixel aspect settings, waited for delayed frame-size updates and added a retry for mismatched preview dimensions.
- Improved Restore and added diagnostics when Premiere declines a size change.

<div dir="rtl">تغییر ابعاد استوری و برگشت به اندازه‌ی قبلی رو بهتر کردیم. اگه پریمیر تغییر رو قبول نکنه، جزئیات بیشتری می‌بینی.</div>

## 1.4.0 · Timeline tools

- Added one-click subtitle tracks and Story 9:16 with per-sequence Restore.
- Replaced automatic sequence assembly with named duration markers. Duplicate ranges are skipped. Older cut XML is interpreted as highlights only.

<div dir="rtl">با یه کلیک زیرنویس رو به تایم‌لاین اضافه کن. بخش‌های پیشنهادی فقط علامت می‌خورن و ویدیو برش نمی‌خوره. حالت استوری هم اضافه شد.</div>

## 1.3.0 · Offline speakers

- Bundled CAM++ and ONNX Runtime for local speaker grouping. Removed the Python setup, model account and token requirement.
- Made Persian the default language for the panel and transcription. Added a single Windows installer with upgrade and rollback checks.

<div dir="rtl">تشخیص گوینده‌ها آفلاین شد. فارسی از اول فعاله و برای نصب فقط یه فایل لازم داری.</div>

## 1.2.0 · Windows support

- Added Windows installation scripts, WAV preset discovery, built-in audio decoding and Windows chat launching.
- Provided a separate optional speaker setup at this stage.

<div dir="rtl">نسخه‌ی ویندوز رو آماده کردیم تا بتونی صدای سکانس رو مستقیم توی پنل به متن تبدیل کنی.</div>

## 1.1.0 · AI handoff

- Added an optional topic and audience field to copied and saved prompts. Replaced Perplexity with Mistral.
- Made the chosen AI chat responsible for selecting highlights.

<div dir="rtl">حالا می‌تونی موضوع ویدیو و مخاطبت رو هم بگی. میسترال هم جای پرپلکسیتی رو گرفت.</div>

## 1.0.0 · First local build

- Introduced the macOS CEP panel, English and Persian controls, TinyASR transcription, optional pyannote speaker recognition and colored SRTs.
- Added duration-aware prompts and an XML workflow that assembled Reel and Review sequences. Version 1.4 replaced this behavior with markers.

<div dir="rtl">اولین نسخه برای مک بود. زیرنویس فارسی و انگلیسی، تفکیک گوینده‌ها و انتخاب بخش‌های جذاب ویدیو از همین‌جا شروع شد.</div>
