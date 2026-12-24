# NoteTouch versions


## v0.32.0 (v77): ready to launch (December 24, 2026)
- First visit: tapping Play starts Korobeiniki on drums, level 1, right away (one short card on how to play, then the song). After the first song, Play opens the song list as before. Home says "Tap to play your first song right now" until then.
- No more timing test before the first song. NoteTouch measures how early or late your taps land during your first songs and tunes the timing by itself ("Timing tuned to your phone"). The − + and Measure buttons are still in the song sheet, and using them turns the automatic tuning off.
- Create opens on Piano (it used to open on Cello, the hardest instrument). The piano needs no tutorial in Create.
- Two more songs in Play: Jingle Bells (James Lord Pierpont, 1857; the chorus twice, the second time faster, with pizzicato cello) and Wellerman back in the list, with its bass now in its real register.
- Challenge links carry the score to beat: the instrument, the level and your artist name if you wrote one. The friend sees "Ana scored 4,321 on Jingle Bells. Beat it!" on Home, the song opens with that instrument and level, and the results say "You beat Ana's 4,321!" or how many points are missing. Old links still work.
- Links look good when shared: title, description and a preview image (og.png) for WhatsApp, Instagram, X and the rest.
- The video for TikTok or Instagram now ends with "Play it free at spjmu.github.io/NoteTouch".
- Community: a flag on each song to report it (it disappears from your list and a report is saved in Firestore, in "reports"), a filter that hides and blocks offensive song or artist names in English and Spanish, and a limit of 3 published songs a day per phone.
- New Privacy and Community rules page (privacy.html), linked from Home.
- Checking for a new version now reads version.json (a few bytes) instead of downloading the whole app (2.7 MB) every time you come back to it.
- Play lanes use more of the screen (up to 30 % of the height each, before 24 %).
- "Pick another song" on the results goes to the song list instead of opening the same song again.
- Phone bar and splash color match the app (yellow).
- Includes v74, v75 and v76, which were never published on their own. Anonymous stats (v76) still wait for the measurement ID.
- New tests: tests/launch_test.js (filter, challenge links, version.json, preview tags, songs) and tests/smoke_test.js (opens the whole app in jsdom: first visit, challenge, Create, Community).

## v0.31.0 (v76): Anonymous usage stats (December 20, 2026)
- NoteTouch now counts how it is used, with Google Analytics in the same Firebase project (notetouch-257a2), so we can see what people like and where they give up. Nothing personal is sent: no names, no song titles people write, no song codes, and no ads signals.
- Play: which song, instrument and level are started, and how each one ends (finished with score, accuracy and stars; left at which second; started again; or app closed). Demo songs keep their name; community songs only count as "community".
- Create: how long people stay and how many notes they play, which instrument they pick, and which tools they use (copy, cut or paste bars, tempo, tap tempo, undo, loop, voice recording, mixer, scale, publish, video, challenge link and more).
- Freestyle: how long people play, how many touches, and Cello or Piano.
- Screens: Home, Play, Community, Create, Freestyle and Results.
- The first time, Home shows a short note about the stats with OK and Turn off. After that, a small "Anonymous usage stats: On/Off" button on Home switches them.
- If the stats are blocked, turned off or not set up yet, nothing is sent and the app works exactly as before.
- Includes v74 and v75, which were never published on their own.
- tests/analytics_test.js checks the events, the note, turning the stats off and on, and that a blocked script never breaks the app.


## v0.30.0 (v75): Tap the blue box to paste (December 16, 2026)
- Copy or move bars: after Copy (or Cut), a single tap on the blue box pastes the bars there, with no need to drag. The next copy waits right after it, so another tap pastes again. Tapping somewhere else moves the blue box there without pasting. Dragging and letting go works as before.
- Includes v74 (vibrato you can hear in Freestyle).

## v0.29.0 (v74): Freestyle vibrato you can hear (December 16, 2026)
- The vibrato now sounds: when a finger trembles in place, the cello note stays on its pitch and a smooth wave moves it up and down half a semitone, at the speed of the tremble (4 to 8 times a second). Before, the pitch only followed tiny finger movements and was hard to hear.
- If the finger stops trembling but keeps holding, the vibrato fades out and the note keeps sounding clean; trembling again brings it back. The wavy ring shows only while the vibrato sounds.

## v0.28.0 (v73): Freestyle vibrato per finger, and the quick-tap "pim" on every sound (December 16, 2026)
- Trembling a finger in place (going back and forth quickly, at least three times in about half a second, without travelling) makes that finger's note vibrate around where it was, about a third of a semitone each way, with a wavy ring around the finger. It works on a dot and between dots, shaking up-down or sideways. Moving the finger away (more than most of a note) ends the vibrato and it slides as before.
- Each finger is separate: in a chord, only the finger that trembles vibrates. A still finger, a slow search for a note, a slide or a wide back-and-forth never start it.
- The piano does not vibrate (a key keeps its note).
- The quick tap-and-release now plays a short "pim" with every sound: the cello plucks (as in v71), and the piano key rings for about a third of a second and then stops by itself.
- Includes v72 (Play lanes), which was never published on its own.
- tests/freestyle_test.js now also checks vibrato in 11 situations and the piano "pim", on three phone sizes.

## v0.27.0 (v72): Play lanes laid out like Create, so chords keep their gaps (December 15, 2026)
- In Play, each instrument now shows every natural note between its lowest and highest note, like Create, even the ones the song never plays, plus only the sharps the song uses, each in its place. Before, Play only showed the notes that were played, so notes that are far apart on a keyboard could end up in lanes right next to each other.
- Can-can: the piano's upbeat chords are now voiced in thirds the way a pianist plays them (G-B-D and F#-A-C, with the bass playing the root) instead of G3-B3-D4 and the C-D-F# cluster, and the final sweep starts on B3. The piano part now spans B3 to G5, under two octaves.
- Drums keep only the drums that sound. Songs made in Create play on the same lanes as in Create.
- Checked with tests/play_lanes_test.js, which builds the real demo lanes and measures every 3-note piano chord on three phone sizes.

## v0.26.0 (v71): Freestyle cello plucks on a quick tap, and Piano replaces Synth (December 15, 2026)
- With the Cello sound, touching a spot and letting go quickly (under about 0.2 s, without sliding) plays a pizzicato: the bow goes quiet at once and the plucked string sounds, with a quick filled flash where you tapped. Holding or sliding still plays with the bow.
- The second Freestyle sound is now Piano instead of Synth. The piano plays whole keys: between dots it plays the nearest key, and sliding strikes each new key once as you pass it.
- Checked with tests/freestyle_test.js (quick taps on every dot, between dots, with a small wobble, long holds, fast slides, cancelled touches, two fingers, and piano taps and slides).

## v0.25.0 (v70): copying bars starts where you are, and shows where it pasted (December 15, 2026)
- When you open Copy or move bars (holding the timeline or More > Copy or move bars), the bar where you are is already selected, instead of a block of four bars. Drag the handles to take more bars; selection stays in whole bars.
- Letting go of a copy right on top of its original pastes nothing ("It is already there"), so its notes are never doubled. A cut piece dropped back where it was leaves the song exactly as it was ("Back where it was").
- After a paste, the spot where it landed keeps a green box labeled "pasted" (one per copy), and the boxes move along when a later paste pushes them right. They clear when you pick other bars or close.
- A piece now lands in steps of its own length counted from where it came from (a 4-bar piece from bar 3 can go to bar 7, 11…). Pieces that start on bar 1, 5, 9… behave as before.
- Bar lines now stand out from beat lines. In Create, each bar starts with a thick dark line and its number at the top, while beats stay as thin light lines. On the timeline at the bottom, bars are full-height darker lines and beats are short light ticks at the bottom edge.
- Checked with tests/range_test.js, which drives the real code with simulated drags (24 checks).

## v0.24.0 (v69): Freestyle turned on its side, and every note is easy to hit (December 15, 2026)
- The 12 notes now run along the long side of the phone, from the bottom (C) up to the top (B), so each note gets about three times more room. The four octaves are columns, from the lowest on the left (C2) to the highest on the right (C5), so the whole screen goes from C2 up to B5. Each column shows its C at the bottom.
- Every dot can be hit now, including the small ones (the sharps). A tap on a dot plays exactly that note; the area around each dot covers less than a third of the space to the next one, so a tap never lands on two notes and there is always a free strip between dots.
- Between dots, and while sliding, the pitch stays free and continuous. The note only stays locked while your finger stays on the dot where it landed.
- Checked with simulated touches on three phone sizes (360x600, 390x780 and 430x860 of play area): all 48 dots, 288 off-center taps, 132 taps between dots or at a column's edge, slides up and down, a trembling finger and two fingers at once.

## v0.23.0 (v68): Freestyle with four octaves and a gentler snap (December 15, 2026)
- Freestyle now has four bands instead of three, so it covers four octaves: C2 at the bottom band up to C6 at the top, about the full range of a cello. The new band is blue.
- The note only locks when your finger lands right on a dot, and it stays locked while you keep it on that dot. Anywhere else, including between dots and while sliding across them, the pitch is free and continuous. Sliding over a dot no longer pulls you onto it.

## v0.22.0 (v67): Freestyle, and Community moves into Play (December 15, 2026)
- Home now shows Play, Create and Freestyle. The Community card is gone from home: Play has two tabs, Demos (the songs carousel) and Community (songs players published). Publishing from Create > Share stays as it was.
- Freestyle: the whole screen is an instrument. Left to right the note goes up through one octave; there are three bands, and each band from top to bottom is one octave lower. The sound is continuous, so sliding glides the pitch. Dots mark the natural notes (C D E F G A B, without names); near a dot the pitch locks to that exact note, and further away it slides freely. Several fingers play at once. Touching makes a ripple, each finger leaves a colored trail, and the dots light up as you pass. Sound: Cello or Synth.

## v0.21.0 (v66): copying and moving bars is animated (December 15, 2026)
- Copy or Cut now lifts the bars off the timeline as a card with a shadow. A cut piece rises from where it was; a copy peels off the original and floats to the next free spot.
- While you drag, the card follows your finger, and the bars after the drop spot slide right to open a gap with the bar number where it will land. A copy keeps its original marked with a dashed outline ("original"); a cut leaves a dashed line where it came from ("was here").
- Letting go drops it with a flash and a small bounce of the timeline (and a short vibration on phones that support it). After pasting a copy, the card lifts again and waits at the next spot for another copy. Cancel on a cut flashes the bars back into place.

## v0.20.0 (v65): notes stay under your finger after copying bars (December 15, 2026)
- Fix: after using Copy or move bars and tapping Done, the instrument lanes were measured while the timeline was still shrinking back. Notes were then drawn and touched in slightly different places, so dragging a note in pause could play a new note instead of moving it. The lanes are now measured again every time their size changes, and the timeline no longer animates its height.

## v0.19.0 (v64): copy, cut and move bars from the timeline (December 15, 2026)
- Create: the A/B block strip at the top is gone. Hold the timeline at the bottom (or tap More > Copy or move bars) and it grows taller. Drag across it to pick bars; the two handles snap to the bar lines, never in between. A small menu shows "Bars X to Y" with Copy, Cut, Delete and Done.
- Copy or Cut puts the bars in your hand as a blue dashed piece. Drag it along the timeline and let go to paste it. It only lands on multiples of its own length from the start of the song: 4 bars can go at bar 1, 5, 9…; 3 bars at 1, 4, 7… What was there moves right to make room.
- After a copy you can drag again to paste more copies; Done closes the selection. Cancel (or Undo) puts a cut piece back where it was. Delete removes the bars and closes the gap.
- Undo takes back each step. Songs saved with v62–v63 blocks open as one tape with every note in place. The 2:00 limit still applies: a paste that would pass it is not made.

## v0.18.0 (v63): delete the whole song (December 15, 2026)
- Create: More has a new "Delete the whole song" option. After you confirm, every instrument, your recorded voice and the parts are deleted, the loop turns off and the tempo goes back to 100, so you start fresh. Undo brings it all back, tempo and parts included.
- It only touches the song on your phone: songs you already published to the community stay as they are.

## v0.17.0 (v62): song parts you can copy and move (December 15, 2026, replaced in v64)
- Create: the song still starts as one tape. Hold the timeline at the bottom (or tap More > Repeat a part) to open "This part": it picks 4 or 8 bars around that point, or your loop if it is on there. Copy this part puts a copy right after it.
- After the first copy, a thin strip of blocks (A, B, C…) appears at the top. A copy keeps its letter, so you can see the song's shape (A A B A). Tap a block to jump to it and loop it while you edit; drag it sideways to change the order; hold it to copy or delete it.
- Blocks are measured in bars, so they follow the tempo. Each note and voice recording belongs to the block where it starts. New bars you record past the last block get blocks of their own.
- Undo takes back a copy, a move or a delete, and the first Undo after the first copy brings back the single tape. Blocks are saved with the song. The 2:00 limit still applies: a copy that would pass it is not made.

## v0.16.0 (v61): each song has its own tempo (December 15, 2026)
- Create: More has a new Tempo setting, from 40 to 200 beats per minute. Move the slider, or tap the Tap button to the beat you want. A soft click plays while you adjust it so you hear the speed before recording.
- The vertical grid lines, the magnet that pulls notes onto a beat (when recording and when you move a note), the metronome, the count-in, the loop and the timeline marks all follow the song's tempo.
- Changing the tempo keeps your notes on the same beats: the song gets faster or slower. Voice recordings keep their own speed; only where they start moves. Undo takes back a tempo change.
- The tempo is saved with the song. Songs made before this version open at 100, as before.
- Playing your own song, challenge links and community songs use the song's tempo. Links and songs shared before this version keep 100.
## v0.15.1 (v60): no more stuck slow motion (December 15, 2026)
- The game and playback follow the phone's sound clock. If the phone gets overloaded (for example, tapping a lot of notes very fast) that clock can fall behind and everything moved in slow motion until you restarted the app. Now NoteTouch notices when the sound clock runs under 80% of real time for 2 seconds, restarts the sound on your next tap (or after a second if you don't tap) and the song continues from the same point at normal speed.
- Play: if the phone never reports that a finger lifted, that finger's sound is released when the same finger comes down again, instead of staying on silently in the background.
- Play: hit sparks are capped, so very fast tapping doesn't pile them up.

## v0.15.0 (v59): songs up to 2 minutes (December 15, 2026)
- Create: the clock shows how long your song is out of the 2:00 limit (for example 0:45 / 2:00) and turns red in the last 15 seconds.
- Recording notes or voice stops by itself at 2:00, and new notes can't start past it.
- Publish to the community only takes songs up to 2:00. Songs made earlier that run longer still play in Create.

## v0.14.2 (v58): community songs (December 15, 2026)
- v57 fixed v56, where a missing closing tag hid the home screen. v58 makes the Community card green and fits its title on narrow phones.
- Create: Share has a new option, "Publish to the community". You give the song a name and your artist name, and anyone who opens NoteTouch can find it and play it.
- Home has a new Community card with the published songs, newest first. Tapping one opens it in Play with the usual instrument and level picker.
- Each published song has its own link, so a challenge from a community song opens that same song.
- Limits: one publish per minute from the same phone, the same song can't be published twice, names up to 40 characters, and very long songs are refused. Voice recordings are never published.
- Songs are stored in Firebase (Firestore). Removing a song is done from the Firebase console; nobody can edit or delete songs from the app.

## v0.13.1 (v55): balanced volumes (December 14, 2026)
- Cello: the pizzicato is louder, a little under a full bow, like a real cello. The bowed cello is a bit louder too, closer to the piano and the bass.
- Bass: the pop (pull up) was much louder than the slap (pull down); now both sit a few dB above a normal note, and a harder pull still sounds louder.
- Cello pizzicato now follows the cello's volume and mute in the mixer, and dips with the band when you miss a note.
- Drums: hi-hat a bit louder, crash a bit softer.

## v0.13.0 (v54)
- Play has four levels instead of Easy/Normal. Level 1 plays only the strong beats (one note every two beats), level 2 one note per beat, level 3 most notes (the old Easy), level 4 the full song (the old Normal). Notes you don't play still sound by themselves.
- Bass: muting and slaps are only asked for at level 4.
- Drums: hi-hats are left to the band at levels 1 to 3.
- Best scores and challenge links keep working; old Easy and Normal bests show under levels 3 and 4.

## v0.12.0: Create looks like Play, and misses are clear (December 14, 2026)

- Create now uses the same instrument view as Play: one shared drawing for the lanes, note names, the line, the rings, the notes, the bow and the mute zone. Create keeps recording and Play keeps scoring.
- The Create screen (top bar, instrument tabs, timeline, buttons, menus) has the new toy look.
- In Play, a missed note is easy to notice: the rest of the band dips for a moment with a dull thud, the ring turns red with an X, and the note gets an X.
- The shared video for TikTok and Instagram keeps its dark look.

## v0.11.0: a new look for the game (December 14, 2026)

- Play has a new look, like a toy instrument: bright yellow, cobalt and tomato, thick dark outlines, chunky buttons that press down, and a bold display font.
- Home, the song menu, the instrument picker, the game screen, pause, calibration and results all share the new look.
- During a song, each instrument has its own color (drums tomato, bass cobalt, piano yellow, cello mint) and notes have dark outlines so they read clearly on the light field.
- Drum shapes have the same dark outline, and the how-to-play drawings use the new colors and outlines.
- Create keeps its look for now; how every instrument sounds and plays is unchanged.

## v0.10.0: NoteTouch in English (December 13, 2026)

- Every screen, button, tutorial, tip and message is now in English, so the app works for players anywhere.
- Note names use letters (C D E F G A B) instead of do re mi.
- Song and instrument names in English: "Jefe final" is now "Final Boss"; Bajo, Batería and Voz are now Bass, Drums and Voice.
- Shared text, video captions and challenge links speak English too.
- Saved songs, best scores and challenge links shared before this version keep working.

## v0.9.1 — en el juego los instrumentos suenan y se tocan igual que en Crear (13 de diciembre de 2026)

- Cada toque suena, aunque no haya nota que atrapar, igual que en Crear.
- Cello: mismo registro, el dedo sigue la línea y se afina al quedarse quieto (el mismo código que Crear); suena con el arco y el pizzicato funciona con cualquier dedo puesto. La estela del arco se dibuja sobre la nota.
- Bajo: la nota sigue vibrando al soltar, se desliza de nota en nota, el slap deja la nota fija y la zona de apagar calla todo lo que suena.
- Piano: la tecla suena mientras el dedo esté puesto y deslizar toca la tecla siguiente.
- Batería: cada golpe suena.
- Un solo código por instrumento: Crear y Jugar usan exactamente el mismo toque de cello, bajo, piano y batería (y el mismo arco). Crear graba lo que tocas; Jugar lo puntúa.
- Fácil: solo trae menos notas; el instrumento se toca igual que en Crear (el cello necesita el arco y el pin se hace en el arco; el bajo se calla con la zona de apagar). La ayuda de cómo se toca también sale en fácil.
- Los retos compartidos guardan el registro de cada instrumento y el arco del cello; los enlaces viejos siguen sonando como cuando se hicieron.

## v0.9.0 — tres canciones nuevas en el juego (13 de diciembre de 2026)

- Korobeiniki (canción popular rusa, la de los bloques que caen): cuatro vueltas, la B más lenta y la última mucho más rápida.
- Can-can (Offenbach, 1858): el galope que se acelera en cada vuelta.
- Jefe final: tema original de NoteTouch, estilo videojuego de 8 bits, con arpegios en el piano.
- Cada una arreglada para los cuatro instrumentos: bajo con slap, pop, deslizamientos y cortes secos; piano con acordes y corridas; cello con arco, pizzicato, doble cuerda y glissando.
- Cada vuelta cambia el carácter: la batería cambia de ritmo y cierra las frases con redobles; el bajo pasa de notas sencillas a slap y pop; el piano alterna acordes, arpegios y barridos; el cello empieza en pizzicato y luego toca con arco, notas largas, doble cuerda y glissando.
- Jefe final ahora empieza con una intro amenazante (riff de bajo, glissando grave del cello y redoble que crece).
- El cello toca entre do3 y si4 y el bajo entre do2 y si3, como en Crear.
- Salen del juego Ievan Polkka y El rey de la montaña.

## v0.8.0 — juego más satisfactorio e interfaz más clara (1 de diciembre de 2026)

- Aciertos con chispas, destellos y sacudón; carteles de racha y multiplicador; ajuste de ritmo la primera vez.
- Tutorial animado por instrumento la primera vez (y "¿Cómo se toca?" cuando quieras).
- Navegación consistente: ‹ arriba a la izquierda en las pantallas, ✕ arriba a la derecha en las hojas.
- Crear: barra superior con volver, nombre de la canción y Compartir; instrumentos con nombre; barra inferior con botones grandes y etiquetas; "Más" con metrónomo, mezcla, ayuda y borrar.
- Compartir ofrece video o reto para jugar.
- Sin pantalla "Toca para empezar"; textos más grandes y con más contraste; mensajes en estados vacíos; tu mejor puntaje en cada canción.

## v0.7.0 — bajo con slap y pop, canciones que aprovechan cada instrumento (1 de diciembre de 2026)

- Bajo: jalón hacia abajo = slap (pulgar), hacia arriba = pop, con grabaciones reales distintas (FluidR3 GM Slap Bass 1 y 2). El slap vibra menos que la nota normal.
- Bajo: deslizar entre notas manteniendo el dedo; silenciar siempre en seco tocando la barra.
- Juego: las notas de bajo piden dirección (estrella amarilla con flecha abajo = slap, celeste con flecha arriba = pop).
- Cello: pisar no suena; toque corto en el arco = pizzicato; sostener = arco con volumen por altura; cambio de nota limpio y glissando solo al deslizar despacio.
- Canciones: el bajo alterna slap y pop y tiene deslizamientos; el cello combina arco, pizzicato, doble cuerda y un glissando final.
- Se ocultó el Sinte.

## v0.6.0 — cello con arco de verdad y pizzicato (30 de noviembre de 2026)

- El cello solo suena con el arco: pisar la nota elige la altura, pero no la hace sonar.
- Tocar el arco hace "pin" (pizzicato, con sonidos reales de cuerdas pellizcadas de FluidR3 GM).
- Deslizar en el arco mantiene la nota viva; la altura del dedo decide el volumen. Si te quedas quieto, se apaga.
- Ievan Polkka: las partes B del cello son en pizzicato. El rey de la montaña: la primera vuelta es en pizzicato, como en el original de Grieg.
- La app se actualiza sola al abrirla; el link no cambia nunca.

## v0.5.0 — bajo y cello nuevos también en Crear (27 de noviembre de 2026)

- Bajo en Crear: la nota vibra sola al soltar; con un jalón rápido al tocar sale el slap; tocar su barra la silencia (toque corto = corte seco, dejar el dedo = apagado suave). Todo queda grabado y suena igual al reproducir y al jugar la canción.
- Cello en Crear: zona del arco a la derecha; si frotas mientras tocas, la intensidad del arco queda grabada. Sin arco, la nota suena entera.

## v0.4.0 — cada instrumento con su personalidad (24 de noviembre de 2026)

- Bajo: pulsas y la nota vibra sola; con un jalón rápido al tocar sale el slap (más fuerte cuanto más rápido). Cuando viene un silencio, se calla tocando la barra: corte seco o apagado suave. Sonido más lleno en el parlante del celular.
- Piano: acordes de tres notas para tocar con varios dedos (unidos por una línea) y corridas rápidas.
- Cello: lleva la melodía. Una mano sigue la curva y la otra frota el arco a la derecha; la velocidad del arco es la intensidad. Doble cuerda al cerrar frases. En Fácil el arco va solo.
- Ievan Polkka y El rey de la montaña rearregladas con estos papeles.

## v0.3.0 — canciones de internet y carrusel (23 de noviembre de 2026)

- Nuevas canciones, virales y de dominio público: Wellerman (el shanty de TikTok), Ievan Polkka (la del puerro que gira) y El rey de la montaña de Grieg, que se acelera en cada vuelta.
- Cada canción trae su propia escala y su propio tempo (incluye sostenidos y bemoles).
- Elegir canción ahora es un carrusel: la del centro suena en demo; tocarla abre la elección de instrumento.

## v0.2.0 — modo jugar (23 de noviembre de 2026)

- Pantalla de inicio con dos caminos: Jugar y Crear.
- Modo jugar estilo Guitar Hero: la canción suena y tú tocas la parte de un instrumento. Si fallas, esa nota no suena.
- Cada instrumento se juega distinto: batería (tocar a tiempo), bajo (mantener), piano (melodía) y cello (seguir las curvas deslizando).
- Calificación perfecto / bien / casi / fallo, racha y multiplicador hasta ×4, estrellas y récord por canción, instrumento y dificultad.
- Dificultad Fácil (menos notas, más margen) y Normal; ajuste del retraso de audífonos o parlante.
- Tres canciones de dominio público con arreglo original de NoteTouch: Korobeiniki, Oda a la alegría (Beethoven) y Cumpleaños feliz (Mildred J. Hill).
- Tu propia canción se puede jugar, y enviar como nivel por enlace (la canción viaja dentro del enlace, sin servidor).
- Retar a un amigo: comparte tu puntaje con el enlace a la misma canción.

## v0.1.0-alpha — 22 de noviembre de 2026

Primera versión completa, probada en Safari de iPhone.

**Tocar y dibujar**
- Lienzo vertical con franjas: tocar y mantener sostiene la nota, deslizar la cambia.
- Imán al pulso al empezar y al soltar; el temblor de la mano no desafina.
- El cello sigue el dedo de forma continua y llega afinado a la nota.
- Al soltar, el trazo se limpia de vibraciones sin perder las pausas, los tiempos ni los gestos.
- Teclado de prueba en la columna de las notas: suena sin grabar.

**Instrumentos**
- Cello y bajo con grabaciones reales (FluidR3 GM), piano de cola real (Salamander Grand
  Piano, de Alexander Holm), sinte cálido y batería con platillo, hi-hat, caja y bombo.
- Reverberación de cuarto y volúmenes parejos entre instrumentos.

**Componer**
- Capas con selector, cada una con su color, ícono y saludo.
- Modo en vivo con cuenta de cuatro; metrónomo opcional.
- Editar en pausa: seleccionar, mover, estirar y borrar notas; deshacer de todo.
- Línea de tiempo en miniatura para saltar, y bucle para repetir un tramo.
- Mezcla por capa: volumen y silenciar.

**Voz**
- Grabar encima de la música, con la cuenta de cuatro.
- Seleccionar un tramo para borrarlo o regrabar solo ese pedazo.
- Tomas que se pueden recortar, mover y borrar.

**Compartir y guardar**
- Video vertical para TikTok, Instagram o WhatsApp, armado en segundos.
- La canción se guarda sola en el celular; la app se instala en la pantalla de inicio.

Publicada en https://spjmu.github.io/NoteTouch/
