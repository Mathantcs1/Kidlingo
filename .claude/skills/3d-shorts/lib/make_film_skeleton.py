"""make_film.py skeleton. Run: python3 make_film.py  -> film.json.  Then (from $WORK):
   python3 toolsrepo/film_plan.py check episodes/<slug>/film.json     # planner gates (aim: 0 FAIL)
   node templates/threejs_film/render.mjs episodes/<slug>/film.json --storyboard   # look at out/storyboard.png
Read SKILL.md + reference/LESSONS.md first. Worked example: examples/lustig/make_film.py."""
import json
from film_lib import *

L, A, B = 'hero', 'other1', 'other2'                      # character keys (any names)
film = dict(
  title='TITLE', fps=30, size=[1080, 1920], words='voice/words.json', end={'s': 57.0},          # end = last spoken word + ~0.3 s
  camera_idea=dict(name='NAME', why='one line: how the camera behaves and why (planner asks for it)'),
  cast={L: dict(puppet='cast:railway', height=1.8), A: dict(puppet='cast:business', height=1.7)},   # see reference/CAST_AND_FACES.md
  places=dict(main=dict(set='paris', light='golden', backdrop=30)),                         # set = sets/<name>.js, light: golden|morning|day|night|interior
  props=dict(),                                                                             # named things cameras/fx can show (pos in metres)
)
T = []
T.append(dict(id='t1', place='main', stations=[
  st(0, [0, -3.5, 1.2], [0, 0, 1.4], 'W', L, hold=0.0),
  st(W('word'), [0.5, -1.8, 1.2], [0, 0, 1.5], 'M', L, lead=4, travel=0.8, hold=0.5),
]))
film['takes'] = T
acts = Acts()
acts.act(L, 0, pos=[0, 0, 0], view='front', dir=1, pose='hands_hips', face='sus')
# any character not in the first shot: acts.act(A, 0, pos=[...], exit=True)  (otherwise it stands in EVERY take: see LESSONS.md #1)
film['acts'] = acts
film['fx'] = []        # [dict(at=W('tower'), kind='glow'|'stamp_stop'|'dust_hit', on='<prop key>')]  aim 1-2 per 10 s on key nouns
film['moods'] = []     # [dict(at=W('gone'), look='warm_up'|'cold'|'spot_hero'|'flash_red')]          aim >= 12 per minute
film['kicks'] = []     # [dict(at=W('again', 2), amp=2.0)]  camera shake on impact words
film['tween'] = dict(frames=4, ease='out')
film['sound'] = []     # [dict(at=W('paid'), name='coin_drop'|'train_leave'|'sting_low')]
json.dump(film, open('film.json', 'w'), indent=1); print('ok', len(acts), 'acts')
