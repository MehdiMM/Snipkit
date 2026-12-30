<p align="center"><img src="docs/media/logo.gif" width="100%" alt="Snipkit for Adobe Premiere Pro"></p>

<p align="center">
  <a href="https://github.com/MehdiMM/Snipkit/releases/latest/download/Snipkit-Setup.exe"><img src="docs/media/download.svg" height="46" alt="Download Snipkit for Windows"></a>
  &nbsp;
  <a href="CHANGELOG.md"><img src="docs/media/history.svg" height="46" alt="Read the changelog"></a>
</p>

<p align="center"><b>Offline Persian and English captions for Premiere Pro</b><br>Windows x64 · Premiere Pro 24+ with CEP support · <a href="#english">English guide</a></p>

<div dir="rtl">

### زیرنویس ویدیوت رو توی خود پریمیر بساز

یه مصاحبه‌ی طولانی داری و نمی‌دونی کجاش برای ریلز خوبه؟ با اسنیپ‌کیت اول صدای ویدیو رو روی کامپیوتر خودت به متن تبدیل کن. بعد اگه خواستی، از هوش مصنوعی کمک بگیر تا قسمت‌های جذابش رو پیدا کنی. اسنیپ‌کیت اون تیکه‌ها رو روی تایم‌لاین علامت می‌زنه و تصمیم آخر برای برش با خودته.

**<a href="https://github.com/MehdiMM/Snipkit/releases/latest/download/Snipkit-Setup.exe">دانلود برای ویندوز</a> · <a href="CHANGELOG.md">چی عوض شده؟</a>**

#### چطوری راهش بندازم؟

۱. پریمیر رو ببند، فایل <bdi>Snipkit-Setup.exe</bdi> رو اجرا کن و نصب رو تأیید کن. اگه قبلاً نصبش کردی، نسخه‌ی جدید جای قبلی رو می‌گیره.

۲. پریمیر رو باز کن و از منوی <bdi>Window → Extensions → Snipkit</bdi> وارد پنل شو. زبان پنل و گفتار از اول فارسیه.

۳. سکانست رو باز کن، تعداد گوینده‌ها رو مشخص کن و «ساخت رونوشت» رو بزن. برای تشخیص خودکار، وقتی عدد روی ۱ هست، یه بار منفی رو بزن. برای این مرحله اینترنت، پایتون یا توکن لازم نداری.

۴. روی هر جمله بزن تا بری به همون قسمت ویدیو. با مداد متن رو اصلاح کن. حالا یا «ذخیره SRT» رو بزن یا با یه کلیک زیرنویس رو به خط زمان اضافه کن. شماره‌ی گوینده‌ها فقط توی پنل دیده می‌شه و روی تصویر فقط حرف‌هاشون میاد.

#### کجای ویدیو برای ریلز خوبه؟

توی بخش «گزیده‌های هوش مصنوعی» مدت ریلز رو انتخاب کن. اگه دوست داشتی، موضوع ویدیو و مخاطبت رو هم بنویس. با انتخاب یکی از ابزارها، دستور و متن کامل کپی می‌شه و صفحه‌ی چت باز می‌شه. خودت متن رو اونجا بچسبون و بفرست. فایل XML جواب رو توی پنل بنداز، بازه‌ها رو بررسی کن و «افزودن نشانگرهای بازه‌ای» رو بزن.

برای استوری، دکمه‌ی «استوری ۹:۱۶» ابعاد سکانس فعلی رو عمودی می‌کنه. حتماً کادر تصویر رو چک کن. با «بازگشت به ابعاد اصلی» می‌تونی برگردی به اندازه‌ی قبلی.

</div>

<p align="center">
  <img src="docs/media/farsi.png" width="31%" alt="Persian transcript with color-coded speakers">
  <img src="docs/media/highlights.png" width="31%" alt="Reel length, topic and six AI chat choices">
  <img src="docs/media/markers.png" width="31%" alt="Suggested ranges on the original timeline">
</p>

<a id="english"></a>

## From interview to captions

Snipkit transcribes your active sequence on your PC. Review the conversation by speaker, click a line to move the playhead, then add a subtitle track or export an SRT. The viewer sees **only the words people say**. Speaker numbers stay in the editor.

1. **[Download the Windows installer](https://github.com/MehdiMM/Snipkit/releases/latest/download/Snipkit-Setup.exe)**, close Premiere and run it. The installer replaces matching Snipkit panels for your Windows user. It checks the new files before discarding the backup.
2. Open **Window → Extensions → Snipkit**. Click **EN** to switch the interface. Select the spoken language separately.
3. Choose 1–12 speakers, or press minus below 1 for **Auto**. Click **Generate transcript**. For better results, mute music first and check short or overlapping replies. You can also import an SRT.
4. Choose **Save SRT** or **Add captions to timeline**. Keep the generated **Snipkit Captions** folder with the project. Unsaved projects use Documents. Turn off speaker colors in Settings for plain SRT text. Some players ignore color tags.

## Find the moments worth sharing

Set a target of 5–600 seconds and optionally describe the topic. Picking ChatGPT, Claude, Gemini, Grok, DeepSeek or Mistral copies the prompt with the full transcript and opens the chat. Paste and send when you're comfortable sharing the text. For long interviews, save the prompt as a file.

Import the returned Snipkit XML, or paste it into the panel. Preview the suggestions and remove any you don't want. **Add range markers** places named start-to-end markers on the current sequence. Clips stay intact. Try the matching [sample transcript](examples/Interview.srt) and [marker XML](examples/Highlights.xml) on a sequence at least 70 seconds long.

| Review and add range markers | Switch to Story and restore |
| :---: | :---: |
| <img src="docs/media/markers.gif" width="340" alt="Pasting XML, reviewing suggestions and adding range markers"> | <img src="docs/media/story.gif" width="340" alt="Changing a sequence to 1080 by 1920 and restoring the original dimensions"> |

**Story 9:16** changes the active sequence to 1080 × 1920. Check framing in the Program Monitor. Clip positions and scale stay as they were. **Restore original size** returns to the saved dimensions.

### Privacy and compatibility

- TinyASR transcription and CAM++ speaker grouping run locally. Both models come with the installer. No Python, tokens or model downloads are required.
- External AI chats are optional. The prompt includes all dialogue, timing and any topic you enter. Review it before sharing.
- The images show the actual panel with sample dialogue and a simulated Premiere host. Windows Premiere integration still needs live verification. Try a copy of your project first. The Windows executable is unsigned.

[Get the latest release](https://github.com/MehdiMM/Snipkit/releases/latest) · [Version history](CHANGELOG.md) · [Build and test](docs/BUILD.md) · [Third-party notices](panel/licenses/NOTICE.txt) · [Report an issue](https://github.com/MehdiMM/Snipkit/issues)
