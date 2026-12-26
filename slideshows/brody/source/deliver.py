import os, sys, shutil, zipfile, time
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1] if len(sys.argv) > 1 else 'stage'
D = [
 dict(id='01-freeze-in-photos', n=1, name='Freeze in photos', order='1st of 5',
  kind='Category 3, The Call-Out', shape='[EXACT PERSON] who [EXACT SITUATION], this is for you',
  slides=['Guys who freeze in photos, this is for you','It\'s not your face. You held the smile too long','Close your eyes. Breathe out. Open, then smile',
   'The app: Cheek Lift, with FaceRep\'s mirror on','Face a little forward. Chin a little down','Don\'t bite down. Leave a tiny gap','Checklist to save, then FaceRep on the App Store'],
  cap='Next time someone says "smile": close your eyes, breathe out, open them, then smile. Try it in one photo today and tell me if it worked 📸',
  tags='#phototips #posingtips #photoposes #faceyoga',
  pin='What do people say when you freeze: "smile properly" or "one more"? 😅',
  words='Slide 4 is FaceRep\'s Cheek Lift screen. The person in its mirror picture is replaced by the drawn man, so he is the same on every slide.',
  next='To every guy stuck with the same photo smile: try this'),
 dict(id='02-workout-mistakes', n=2, name='Workout mistakes', order='3rd of 5',
  kind='Category 8, The Trend Hijack', shape='[NUMBER] [THINGS] every [ROLE] should [ACTION]',
  slides=['4 face workout mistakes every beginner should stop','1. Too fast. Hold each rep about 5 seconds','2. Too hard. On your jaw, use half your strength',
   '3. Guessing. The app: FaceRep counts every rep and every hold','4. Once a week. Do a few minutes a day instead','It trains muscle. It won\'t burn fat or change bones','Which one is yours?'],
  cap='Slow reps, an easy jaw, a few minutes a day. If a jaw move hurts or clicks, skip it. Which mistake is yours: 1, 2, 3 or 4?',
  tags='#faceyoga #facialexercises #workoutmistakes #beginnerworkout',
  pin='1, 2, 3 or 4? Be honest 👀',
  words='Keep slide 6. The app\'s rule is that face training never burns fat or changes bones.',
  next='How is nobody talking about training your face?'),
 dict(id='03-mouth-vs-cheek-smile', n=3, name='Mouth smile vs cheek smile', order='4th of 5',
  kind='Category 4, The Comparison', shape='[OLD WAY] vs [NEW WAY] for [JOB]. only one takes [SHORT TIME]',
  slides=['Mouth smile vs cheek smile. Only one reaches your eyes','Your mouth is smiling. Your eyes aren\'t','The app: Cheek Lift, in FaceRep',
   'Try it now. Lips closed. Smile wide','Now push your cheeks up, toward your eyes','Hold 5 seconds. Relax for 3. Repeat 12 times','Did your eyes move?'],
  cap='Lips closed, smile wide, then push your cheeks up toward your eyes. Did your eyes move on the second one? 👀',
  tags='#smile #faceyoga #facialexercises #tryitnow',
  pin='Did your eyes move, or only your mouth? 👀',
  words='The 12 reps, 5-second hold and 3-second rest are the app\'s own Cheek Lift numbers.',
  next='If you smile with only your mouth, read slide 4'),
 dict(id='04-puffy-morning', n=4, name='Puffy morning', order='5th of 5',
  kind='Category 5, The Regret Reveal', shape='if you [EXACT SITUATION], fix this before [MOMENT]',
  slides=['If you wake up puffy, fix this before bed','Usually it\'s not fat. It\'s water, from lying flat all night','The app: FaceRep trains muscle. For the water, do this tonight',
   'Less salt at dinner','Sleep with your head a little higher','It usually goes down once you\'re up','Puffy this morning? Yes or no'],
  cap='Less salt at dinner, your head a little higher at night, then give it the morning. If the puffiness stays all day, ask a doctor. Puffy today?',
  tags='#puffyface #morningroutine #sleeptips #faceyoga',
  pin='What was dinner last night? 🍕 or 🍜',
  words='Slide 3 says plainly that FaceRep trains muscle and the water is a separate thing. Don\'t change it to say the app removes puffiness.',
  next='If you\'re puffy in every morning photo, read slide 4'),
 dict(id='05-phone-neck', n=5, name='Phone neck', order='2nd of 5',
  kind='Category 1, The Open Loop', shape='someone explain how [SIMPLE INPUT] turned into [RESULT]',
  slides=['Someone explain how one phone turned into this neck','Look down: your head drifts forward and your jaw hides','The app: FaceRep can remind you, posture check at 3 PM',
   'Try this now: glide your head straight back','Stop when your ears are over your shoulders','Hold 5 seconds. Do 10. That\'s a chin tuck','Did you just sit up straight?'],
  cap='Glide your head straight back until your ears sit over your shoulders. Hold 5 seconds, 10 times. Do it before your next scroll 📱',
  tags='#techneck #posture #chintuck #posturecheck',
  pin='Did you just sit up straight? Be honest 😅',
  words='Chin Tuck is a Premium exercise in the app, so don\'t add a line that says otherwise.',
  next='To everyone reading this with their chin on their chest: try this'),
]
def post(d):
  n = f"{d['n']:02d}"
  s = '\n'.join(f'  {i+1}.png  {t}' for i, t in enumerate(d['slides']))
  return f"""{n} {d['name']}: slideshow for TikTok and Instagram (US)
  Post it {d['order']}.
  {n}-tiktok     1.png to 7.png, 1080 x 1920
  {n}-instagram  1.png to 7.png, 1080 x 1440

THE HOOK (slide 1)
  {d['slides'][0]}
  From the 48-hook list: {d['kind']}
  Sentence shape: {d['shape']}

THE SLIDES
{s}

HOW TO POST ON TIKTOK (the app on your phone)
  + > Upload > turn on Select multiple > tap 1 to 7 in order > Next
    If the bottom button says "Switch to photo mode", tap it, so people can move through the slides themselves.
  Add sound: pick one from the Commercial Music Library.
    With "Your brand" turned on below, TikTok only allows sounds from that library.

TITLE (if TikTok shows a title box)
  {d['slides'][0]}

CAPTION
  {d['cap']}

HASHTAGS (at the end of the caption)
  {d['tags']}

SETTINGS
  Disclose post content: On > Your brand
  AI-generated content: Off (real app screens and a man drawn in code, no AI voice), as on your earlier post Every muscle
    The app's own exercise drawings, seen inside the phone, are AI-made. TikTok requires the label on realistic
    AI pictures and encourages it on other AI-made ones. Off fits drawings; On is the safer choice.
    Use the same setting on all five, so it can't tilt the test. TikTok can also add the label by itself.
  Comments on

PINNED COMMENT
  {d['pin']}

TIME
  About 7 PM US Eastern (5:30 AM India time)

INSTAGRAM
  + > Post > select all 7 pictures from {n}-instagram, in order. Keep the full 3:4 shape if it offers to crop.
  Same caption, hashtags, pinned comment and time. AI label: the same choice as on TikTok.

WORDS
  {d['words']}
"""
import kit
def fit(t, f, w):
  out = ['']
  for x in t.split():
    y = (out[-1] + ' ' + x).strip()
    if f.getlength(y) <= w: out[-1] = y
    else: out.append(x)
  return out
def preview(d, path):
  W, H, G = 540, 960, 24
  im = Image.new('RGB', (3 * W + 4 * G, 3 * H + 4 * G), '#EDEFF3'); dr = ImageDraw.Draw(im)
  for i in range(7):
    a = Image.open(f"out/{d['id']}/tiktok/{i+1}.png").resize((W, H), Image.LANCZOS)
    im.paste(a, (G + i % 3 * (W + G), G + i // 3 * (H + G)))
  x, y, w = G * 3 + W + 30, 3 * G + 2 * H + 40, 2 * W - 60
  A = lambda n: ImageFont.truetype(kit.ANTON, n); I = lambda n, k='Medium': ImageFont.truetype(kit.INTER % k, n)
  def put(t, f, c, gap):
    nonlocal y
    for l in fit(t, f, w): dr.text((x, y), l, font=f, fill=c); y += int(f.size * 1.32)
    y += gap
  put(f"{d['n']:02d}  {d['name']}", A(76), '#10131A', 6)
  put(f"Post it {d['order']}", I(38, 'Bold'), '#2F5BEA', 34)
  put('Hook', I(30, 'Bold'), '#6A7180', 0); put(d['kind'].split(', ')[1] + ' (' + d['kind'].split(', ')[0].lower() + ' of the 48-hook list)', I(36), '#10131A', 26)
  put('Caption', I(30, 'Bold'), '#6A7180', 0); put(''.join(c for c in d['cap'] if ord(c) < 0x2600).strip(), I(36), '#10131A', 26)
  put('Hashtags', I(30, 'Bold'), '#6A7180', 0); put(d['tags'], I(36), '#10131A', 0)
  assert y < 3 * G + 3 * H, y
  im.save(path, optimize=True)
if __name__ == '__main__':
  for d in D:
    n = f"{d['n']:02d}"; root = f"{OUT}/{d['id']}"; os.makedirs(root, exist_ok=True)
    now = time.time() // 2 * 2
    files = []
    for fmt in ('tiktok', 'instagram'):
      os.makedirs(f'{root}/{n}-{fmt}', exist_ok=True)
      for i in range(1, 8):
        p = f'{root}/{n}-{fmt}/{i}.png'; shutil.copyfile(f"out/{d['id']}/{fmt}/{i}.png", p); os.utime(p, (now - i * 60,) * 2); files.append(p)
    p = f'{root}/post.txt'; open(p, 'w', encoding='utf-8').write(post(d)); files.append(p)
    with zipfile.ZipFile(f"{OUT}/{d['id']}.zip", 'w', zipfile.ZIP_STORED) as z:
      for f in files: z.write(f, f"{d['id']}/" + os.path.relpath(f, root).replace('post.txt', f'{n}-post.txt'))
    preview(d, f"{OUT}/{d['id']}-preview.png")
