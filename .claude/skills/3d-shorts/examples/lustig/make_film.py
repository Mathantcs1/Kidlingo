import json
W = lambda w, n=1, off=0: [w, n, off]
def st(at, pos, aim, framing, subject, shows=None, lens=24, hold=0.6, lead=None, **k):
    d = dict(at=at, pos=pos, aim=aim, lens=lens, subject=subject, framing=framing, hold=hold)
    if shows: d['shows'] = shows
    if lead is not None: d['lead'] = lead
    if isinstance(at, list) and 'word' not in k: d['word'] = at[0]
    d.update(k); return d
L, D1, D2, D3, COP = 'lustig', 'dealer1', 'dealer2', 'dealer3', 'cop'
film = dict(
  title='He Sold the Eiffel Tower. Twice. (three.js test)', fps=30, size=[1080, 1920], words='voice/words.json', end={'s': 57.0},
  camera_idea=dict(name='The sale', why='The camera behaves like the con: it creeps in close to the man with the plan, rests on every noun, and at the twist it flies in a POV swoop onto the loser on the bench.', signature='A fast POV swoop from above the avenue down onto the dealer on the bench on the line "somewhere, a man is holding a receipt".'),
  cast={L: dict(puppet='cast:railway', height=1.8), D1: dict(puppet='cast:business', height=1.7), D2: dict(puppet='cast:mechanic', height=1.75), D3: dict(puppet='cast:blacksmith', height=1.7), COP: dict(puppet='cast:police', height=1.75)},
  places=dict(paris=dict(set='paris', light='golden', backdrop=30), cafe=dict(set='paris', light='golden', backdrop=30), scrap=dict(set='scrapyard', light='day', backdrop=9), hotel=dict(set='hotel', light='interior', backdrop=7), platform=dict(set='platform', light='morning', backdrop=5.5), bench=dict(set='paris', light='night', backdrop=30), hotel2=dict(set='hotel', light='interior', backdrop=7), finale=dict(set='paris', light='night', backdrop=30)),
  props=dict(tower=dict(pos=[0, 30, 15], kind='tower'), newsboard=dict(pos=[-6.75, -3.4, 1.7], kind='board'), crane=dict(pos=[-3.5, 6.0, 4.0], kind='crane'), chandelier=dict(pos=[0, 3, 3.6], kind='chandelier'), window=dict(pos=[0, 6.7, 1.9], kind='window'), cash=dict(held_by=D1), letter=dict(held_by=D1), train=dict(pos=[0, 4.2, 1.2], kind='train'), soldsign=dict(pos=[0, 6.45, 2.5], kind='sign')),
)
T = []
# ---- take 1: Paris at golden hour (L1-L2)
T.append(dict(id='t1', place='paris', stations=[
  st(0, [-0.9, -3.6, 0.45], [0, 0, 1.5], 'W', L, ['tower'], hold=0.0),
  st(W('eiffel'), [0.0, -3.0, 0.3], [0, 30, 15], 'P', L, ['tower'], lead=6, travel=1.1, hold=0.4, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('then'), [0.71, -2.08, 0.9], [0.0, 0.0, 1.0], 'M', L, lead=5, travel=0.7, hold=0.5),
  st(W('paris'), [1.3, -7, 3.0], [0, 12, 4], 'P', L, ['tower'], lead=3, travel=0.8, hold=0.7),
  st(W('tower', 2), [0.6, 10, 1.0], [0, 30, 12], 'P', L, ['tower'], lead=8, travel=2.0, hold=0.5, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('repaint'), [2.0, 17, 1.4], [0.5, 30, 5.0], 'O', L, ['tower'], lead=5, travel=1.0, hold=0.5)]))
# ---- take 2: café (L3)
T.append(dict(id='t2', place='cafe', stations=[
  st(W('a', 2), [-2.2, -2.6, 1.0], [-4.7, 0.4, 1.1], 'W', L, ['newsboard'], lead=0, hold=0.6),
]))
T.append(dict(id='t2b', place='cafe', stations=[
  st(W('news'), [-2.4, -3.4, 1.5], [-6.75, -3.4, 1.7], 'O', L, ['newsboard'], lead=3, travel=1.6, hold=0.35),
]))
# ---- take 3: scrap yard (L4 first half)
T.append(dict(id='t3', place='scrap', stations=[
  st(W('he', 2), [0.44, -2.89, 0.8], [0.0, 0.0, 1.5], 'W', D2, [D1, D3, 'crane'], lead=0, hold=0.5),
  st(W('letters'), [-1.16, -2.2, 1.5], [-1.07, 0.0, 1.1], 'M', D1, lead=4, travel=0.7, hold=0.5),
  st(W('six'), [0.09, -2.86, 1.2], [0.0, 0.0, 1.5], 'W', D2, [D1, D3], lead=3, travel=0.7, hold=0.4),
  st(W('dealers'), [2.38, -1.67, 1.5], [0.95, 0.0, 1.1], 'M', D3, lead=3, travel=0.7, hold=0.4),
  st(W('invites'), [-2.6, -1.4, 2.9], [-3.5, 6, 4.5], 'O', D2, ['crane'], lead=4, travel=1.2, hold=0.4)]))
# ---- take 4: hotel (L4 second half, L5, L6, L7 first half)
T.append(dict(id='t4', place='hotel', stations=[
  st(W('secret'), [0, -4.6, 1.0], [0, 4, 1.7], 'P', L, ['chandelier'], lead=0, hold=0.5, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('grand'), [0, 0.4, 2.4], [0, 3, 3.7], 'O', L, ['chandelier'], lead=6, travel=1.3, hold=0.4),
  st(W('pitch'), [0.5, 1.11, 0.9], [-0.2, 3.2, 1.3], 'M', L, lead=4, travel=0.9, hold=0.5),
  st(W('tower', 3), [0.0, 0.8, 1.6], [0, 6.7, 1.5], 'O', L, ['window'], lead=6, travel=0.9, hold=0.6),
  st(W('city', 2), [1.07, 1.41, 0.9], [-0.2, 3.2, 1.3], 'M', L, lead=4, travel=0.9, hold=0.5),
  st(W('one'), [-1.06, -0.2, 1.1], [-1.0, 2.0, 1.1], 'M', D1, lead=3, travel=0.8, hold=0.5),
  st(W('thousands'), [0.21, -1.21, 1.2], [-0.16, 2.99, 1.6], 'W', L, [D1, D2, D3], lead=4, travel=0.9, hold=0.5),
  st(W('one', 2), [-1.21, 0.62, 1.1], [-1.0, 2.0, 1.3], 'C', D1, lead=3, travel=0.8, hold=0.5),
  st(W('lustig', 2), [0.1, 1.02, 0.9], [-0.2, 3.2, 1.3], 'M', L, lead=5, travel=0.9, hold=0.5),
  st(W('the', 8), [-0.88, -0.2, 1.1], [-1.0, 2.0, 1.1], 'M', D1, lead=3, travel=0.8, hold=0.5),
  st(W('bribe'), [-0.5, 0.9, 1.2], [-1.1, 2.0, 1.1], 'O', D1, ['cash'], lead=4, travel=0.8, hold=0.5)]))
# ---- take 5: station platform (L7 second half)
T.append(dict(id='t5', place='platform', stations=[
  st(W('by'), [1.24, -1.83, 0.6], [0.37, 0.16, 1.1], 'W', L, ['train'], lead=0, hold=0.5),
  st(W('checked'), [-3.0, -2.2, 1.1], [0, 3.5, 1.2], 'O', L, ['train'], lead=4, travel=0.9, hold=0.5, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('gone'), [0.0, -4.5, 1.2], [2.5, 4, 1.2], 'W', L, ['train'], lead=3, travel=0.8, hold=0.4, drift=[0.15, 0.0, 0.0], creep=0.0005)]))
# ---- take 6: the dealer on the bench at night (L8 first half)
T.append(dict(id='t6', place='bench', stations=[
  st(W('embarrassed'), [1.9, 0.4, 1.1], [2.6, 2.05, 0.95], 'C', D1, lead=0, hold=0.7),
]))
T.append(dict(id='t6b', place='bench', stations=[
  st(W('police'), [0.52, -0.98, 1.2], [-2.42, 9.11, 1.4], 'W', COP, lead=4, travel=1.6, hold=0.5)]))
# ---- take 7: hotel again, at night (L8 second half)
T.append(dict(id='t7', place='hotel2', stations=[
  st(W('so'), [0.06, -1.87, 1.2], [0.06, 3.0, 1.6], 'W', L, [D2, D3], lead=0, hold=0.5),
  st(W('did'), [-0.11, 1.8, 0.9], [-0.2, 3.2, 1.3], 'C', L, lead=3, travel=0.7, hold=0.4),
  st(W('again', 2), [0.0, 0.6, 1.7], [-0.4, 4.5, 1.8], 'O', L, ['window'], lead=3, travel=0.7, hold=0.6)]))
# ---- take 8: the avenue at night, the ending (L9-L10)
T.append(dict(id='t8', place='finale', stations=[
  st(W('the', 12), [0.0, -3.2, 0.6], [0, 30, 12], 'P', D1, ['tower'], lead=0, hold=0.5, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('stands'), [0.0, 1.5, 0.8], [0, 30, 14], 'P', D1, ['tower'], lead=4, travel=1.5, hold=0.4, drift=[0.15, 0.0, 0.0], creep=0.0005),
  st(W('somewhere'), [1.76, -0.13, 0.8], [2.95, 2.01, 1.2], 'W', D1, lead=8, travel=1.3, hold=0.4),
  st(W('receipt'), [1.6, -0.2, 1.0], [2.6, 2.0, 1.0], 'O', D1, ['letter'], lead=8, travel=1.3, hold=0.5),
  st(W('lesson'), [0.0, -2.5, 1.5], [0, 30, 12], 'P', D1, ['tower'], lead=5, travel=1.2, hold=0.6, drift=[0.12, 0.0, 0.03], creep=0.0006)]))
film['takes'] = T
film['kicks'] = [dict(at=W('again', 2), amp=2.0), dict(at=W('gone'), amp=1.0)]
A = []
def act(who, at, **k): A.append(dict(who=who, at=at, **k))
tele = dict(move_s=0.03)
# Lustig: golden-hour avenue
act(COP, 0, pos=[-2.8, 9.0, 0], view='front', dir=1, pose='stand', face='standard', exit=True)
act(L, 0, pos=[0, 0, 0], view='front', dir=1, pose='hands_hips', face='sus')
act(L, W('eiffel'), face='proud', pose='point_up', lead=4)
act(L, W('then'), face='troll', pose='finger_up', lead=3)
act(L, W('again'), face='evil', pose='hands_hips', lead=2)
act(L, W('paris', 1), exit=True, lead=0)
# café
act(L, W('a', 2), pos=[-4.9, 0.3, 0], view='front', dir=1, pose='sit_chair', face='sus', prop='notebook', hand='R', visible=True, lead=0, **tele)
act(L, W('news'), face='troll', lead=3)
act(L, W('opportunity'), face='money', lead=6)
act(L, W('he', 2), exit=True, lead=0)
# scrap yard: three dealers read the letters
for who, pos, face in [(D1, [-0.95, 0, 0], 'confused'), (D2, [0.0, 0.2, 0], 'sus'), (D3, [0.95, 0, 0], 'confused')]:
    act(who, W('he', 2), enter=True, pos=pos, view='front', dir=1, pose='stand', face=face, lead=0, visible=True)
act(D1, W('letters'), pose='hold_up', prop='letter', hand='R', face='starstruck', lead=4)
act(D2, W('six'), face='jawdrop', lead=3); act(D3, W('six'), face='money', lead=3)
act(D3, W('dealers'), face='proud', lead=3)
for who in (D1, D2, D3): act(who, W('secret'), exit=True, lead=0)
# hotel: the meeting
act(L, W('secret'), pos=[-0.2, 3.2, 0], view='front', dir=1, pose='hands_hips', face='evil', visible=True, lead=0, **tele)
act(D1, W('secret'), pos=[-1.0, 2.0, 0], view='front', dir=1, pose='stand', face='confused', prop=None, visible=True, lead=0, **tele)
act(D2, W('secret'), pos=[1.0, 2.1, 0], view='front', dir=1, pose='stand', face='sus', visible=True, lead=0, **tele)
act(D3, W('secret'), pos=[0.0, 0.9, 0], view='front', dir=1, pose='stand', face='confused', visible=True, lead=0, **tele)
act(L, W('pitch'), pose='point_out', face='evil', say=[62, 80], lead=4)
act(D1, W('one'), face='starstruck', pose='clap', lead=3)
act(D2, W('thousands'), face='jawdrop', lead=4); act(D3, W('thousands'), face='money', lead=4)
act(D1, W('one', 2), face='puppy', pose='hand_mouth', lead=3)
act(L, W('lustig', 2), pose='cool', face='troll', lead=5)
act(D1, W('the', 8), pose='hold_out', prop='wage', hand='R', face='puppy', lead=3)
act(D1, W('bribe'), prop='coin', hand='R', face='sick', lead=3)
for who in (L, D1, D2, D3): act(who, W('by'), exit=True, lead=0)
# platform: he leaves
act(L, W('by'), pos=[0, 0, 0], view='front', dir=1, pose='cool', face='troll', prop='box', hand='R', visible=True, lead=0, **tele)
act(L, W('lustig', 3), pose='walk0', face='evil', pos=[3.0, 0.2, 0], walk=True, move_s=1.1, lead=2)
act(L, W('gone'), exit=True, lead=0)
# the dealer on the bench at night
act(D1, W('the', 11), pos=[2.6, 2.05, 0], view='front', dir=1, pose='sit_chair', face='deadInside', prop=None, visible=True, lead=0, **tele)
act(D1, W('embarrassed'), face='awkward', lead=3)
act(COP, W('police'), pos=[-2.8, 9.0, 0], view='front', dir=1, pose='stand', face='standard', visible=True, lead=3, **tele)
act(D1, W('police'), face='sick', pose='hand_mouth', lead=3)
act(COP, W('so'), exit=True, lead=0); act(D1, W('so'), exit=True, lead=0)
# hotel again, night
act(D2, W('so'), pos=[-1.0, 2.1, 0], view='front', dir=1, pose='stand', face='confused', visible=True, lead=0, **tele)
act(D3, W('so'), pos=[1.0, 2.0, 0], view='front', dir=1, pose='stand', face='starstruck', visible=True, lead=0, **tele)
act(L, W('so'), pos=[-0.2, 3.2, 0], view='front', dir=1, pose='cool', face='troll', visible=True, lead=3, **tele)
act(L, W('came'), face='evil', lead=2)
act(L, W('did'), pose='hands_hips', face='troll', lead=3)
act(L, W('again', 2), pose='point_out', face='evil', lead=3)
for who in (L, D2, D3): act(who, W('the', 12), exit=True, lead=0)
# finale: the dealer holds the receipt
act(D1, W('the', 12), pos=[2.6, 2.05, 0], view='front', dir=1, pose='sit_chair', face='deadInside', visible=True, lead=0, **tele)
act(D1, W('receipt'), pose='hold_up', prop='letter', hand='R', face='sick', lead=4)
act(D1, W('shame'), face='deadInside', pose='sit_chair', lead=3)
film['acts'] = A
S = lambda t, a, b, subj, **k: dict(text=t, words=[a, b], subject=subj, **k)
film['sentences'] = [S('A man sold the Eiffel Tower. Then he sold it again.', 0, 10, L), S('Paris long ago, the tower is rusting and the city cannot afford to repaint it.', 11, 25, L, show=['tower']), S('A con man named Victor Lustig reads the news and sees an opportunity.', 26, 38, L), S('He sends fake government letters to six scrap metal dealers and invites them to a secret meeting at a grand hotel.', 39, 59, D2), S('His pitch, the tower is coming down, and the city needs one dealer to haul away thousands of tons of iron.', 60, 80, L), S('One dealer was desperate to impress the elite, Lustig played on exactly that.', 81, 93, D1), S('The dealer paid and added a bribe on top, by the time anyone checked, Lustig was gone.', 94, 110, D1), S('The dealer was too embarrassed to call the police, so Lustig came back and did it all again.', 111, 128, D1), S('The tower still stands, and somewhere a man is holding a receipt for it.', 129, 142, D1), S('The lesson, shame protects scammers more than lies do.', 143, 151, D1)]
film['fx'] = [dict(at=W('eiffel'), kind='glow', on='tower'), dict(at=W('news'), kind='stamp_stop', on='newsboard'), dict(at=W('scrap'), kind='dust_hit', on='crane'),
  dict(at=W('grand'), kind='glow', on='chandelier'), dict(at=W('paid'), kind='glow', on='cash'), dict(at=W('gone'), kind='dust_hit', on='train'),
  dict(at=W('again', 2), kind='stamp_stop', on='soldsign'), dict(at=W('receipt'), kind='glow', on='letter'), dict(at=W('stands'), kind='glow', on='tower'),
  dict(at=W('letters'), kind='glow', on='letter'), dict(at=W('thousands'), kind='dust_hit', on='crane')]
film['moods'] = [dict(at=W('again'), look='warm_up'), dict(at=W('news'), look='spot_hero'), dict(at=W('opportunity'), look='warm_up'), dict(at=W('secret'), look='spot_hero'),
  dict(at=W('grand'), look='warm_up'), dict(at=W('lustig', 2), look='spot_hero'), dict(at=W('bribe'), look='cold'), dict(at=W('paid'), look='warm_up'), dict(at=W('gone'), look='spot_hero'),
  dict(at=W('embarrassed'), look='cold'), dict(at=W('so'), look='flash_red'), dict(at=W('again', 2), look='flash_red'), dict(at=W('somewhere'), look='spot_hero'),
  dict(at=W('receipt'), look='warm_up'), dict(at=W('lesson'), look='cold')]
film['sound'] = [dict(at=W('paid'), name='coin_drop'), dict(at=W('gone'), name='train_leave'), dict(at=W('again', 2), name='sting_low')]
film['tween'] = dict(frames=4, ease='out')
json.dump(film, open('film.json', 'w'), indent=1)
print('ok', len(A), 'acts')
