# Between Ticks

Open **Between Ticks.html** to watch offline on a computer. Use the website for phones, tablets and social links.

## Watching

Choose **Play film**. The entire film plays continuously for 3 minutes and 36 seconds. The score and effects are synchronized to the picture. There is no narration in this edition. The film ends on “Time is all we have left.” **Replay** starts from the beginning and **Title screen** returns to the opening image.

Move the pointer or tap to show controls. Drag the timeline to see a preview, then release to seek. Space or K toggles playback. Left and right arrows or J and L skip ten seconds. M toggles sound, C toggles English sound captions and F toggles full screen. On devices that manage volume, use the hardware buttons. The film contains fast camera moves and flashes of light.

## Hosting

Use **Between Ticks Site** or extract **Between Ticks - Web.zip**. For the Mac handoff, use the **site** folder in the handoff ZIP. Publish just the contents of that folder. Keep filenames and capitalization intact. The page runs from static files without a build command, API keys or third-party scripts.

Choose the final HTTPS address before going live. In index.html, set the og:image and twitter:image entries to the absolute address of share.jpg under that directory. The supplied relative placeholders are for local review. The optional set_address.py helper in the editing kit prepares a fresh web ZIP for an address with a trailing slash.

Use a host that serves MP4 byte ranges. Check its maximum individual file size against the actual size of wide.mp4. Serve MP4, VTT, JPEG and HTML as video/mp4, text/vtt, image/jpeg and text/html. Leave MP4s uncompressed. Do not serve index.html in place of a missing media file. Preserve credits.txt and the font license.

The player selects the landscape or portrait shot for the viewport. A change in orientation keeps the same time. A slow connection or Data Saver can select a smaller edition. To check those paths, append `?quality=lite`, `?quality=full` or `?inapp=x&quality=lite`. The last option reserves room for an in-app browser’s lower toolbar on phone layouts.

## Public link checks

Test the actual link in Safari and the X in-app browser on iOS and Android. Confirm that the share card and Play film button are visible. Check audio, seek, captions, screen rotation and recovery after leaving the page. On the final clock, test both Replay and Title screen. Desktop browser size tests cannot establish actual device or X app behavior.

If an optional narrated edition is approved later, use the voice kit to create a separate mix and matching captions. With that mix included, the title screen starts with Narration on. Switch it off before playing to hear the score and effects alone. Replay and Title screen remember the current selection for that session. Keep private audio, draft scripts and standalone review files outside the published site.
