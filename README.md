# Vaishno’s Little Universe

**A Life I Dreamt With You**  
A film by Suraj · Extended edition · 11 minutes 51 seconds

## Watch with Live Server

1. Extract this ZIP into a new folder. Open the folder in VS Code.
2. Right-click **index.html** and select **Open with Live Server**.
3. Click **Begin our journey** once to start the film and its music.

Everything plays in order. The pictures and words reframe when you rotate a phone. Tap to show the controls. Pause, drag the timeline or use the circular arrow to restart. On a keyboard, use M for music and the arrow keys to move five seconds when the timeline is not focused. Switching tabs pauses playback.

**Refreshing is safe.** The film remembers where you stopped. After a refresh (or closing and reopening the page) it comes back on the same frame, paused, and one tap carries on from there. Browsers only allow music after a tap, so that one tap is unavoidable. On the cover, the button then reads "Continue from 5:03" and a small link offers "Start from the beginning". Finishing the film clears the saved spot. Replaying a single chapter never overwrites it.

After the last scene, choose the whole film or a chapter. Tap each of the five flowers to open a small note. The replay menu stays unlocked in this browser if local storage is available.

The standalone MP4 plays separately on a phone or computer. It is not needed inside this folder. A Live Server localhost link only opens on the computer running it.

## Change the music

The film no longer depends on the length of any song. It runs on its own clock, and the music is a playlist behind it.

1. Put your songs in **assets/music/** (mp3 works everywhere).
2. Open **js/story.js** and edit the `music.tracks` list near the bottom. One line per song, in the order you want them. The list repeats, and every song fades in and out softly.
3. A file that is missing or broken is skipped. If none can play, the film simply runs without music.

The original score (`assets/ek-umar.mp3`) is the last line of that list as a safety net. Delete the line once your own songs are in. Music keeps playing on the final "One more time?" screen, pauses when you pause, and the mute choice is remembered.

## Watch again

| Start | Chapter |
| --- | --- |
| 0:00 | Vaishno’s Little Universe |
| 0:42 | Pehli nazar |
| 1:15 | Lonavala |
| 2:21 | Hamari pehli date |
| 3:15 | Ek sawaal |
| 3:48 | Mandap mein |
| 4:15 | Hamare saat phere |
| 6:42 | Vaishno ka pati |
| 7:48 | Subah ke das minute |
| 9:03 | Tiffin ki chitthi |
| 10:03 | Ghar aa gayi tum |
| 11:03 | Ek umar baad |

## Edit the story

- **js/story.js** holds chapter times, titles, lines and flower messages. Each shot starts at its first number in seconds. The on-screen handwritten note is typeset separately in the letter function in **js/cinema.js**.
- **js/cinema.js** draws the illustrations, movement, wedding procession and text. The wedding runs for seven rounds of 21 seconds. The music is independent of the timings, so scenes can be retimed freely.
- **js/player.js** manages the film clock, the music playlist, the saved position, the timeline and chapter selection.
- **assets** holds the local artwork and the original instrumental soundtrack. **assets/music** holds your own songs. Some illustrations contain two panels. The two transparent pose sheets supply the wedding walk.
- **fonts** holds Cormorant Garamond and DM Sans with their licenses.

No package installation, subscription or external service is needed. Only three small things are saved in this browser: the completion flag, your last position and the mute choice. The player has no analytics or camera access.
