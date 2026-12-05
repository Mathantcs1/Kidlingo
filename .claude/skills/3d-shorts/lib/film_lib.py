"""Helpers shared by every make_film.py (3d-shorts). Import with: from film_lib import *
Time anchors: W('word', n, offset) = the n-th occurrence (1-based) of that word in voice/words.json (+offset frames).
Characters: act() lines build film['acts']; st() builds a camera station; see SKILL.md for the rules that matter."""
import json, re, collections

W = lambda w, n=1, off=0: [w, n, off]

def st(at, pos, aim, framing, subject, shows=None, lens=24, hold=0.6, lead=None, **k):
    """One camera station. at: frame | W(...) | {'s': sec}. framing W whole body / M medium / C close / P place / O object insert.
    lead = frames the camera arrives BEFORE the word (3-8 typical); travel = seconds of the move into it; hold = seconds at rest.
    Optional drift=[mx,my,mz] (m/s) + creep (0.0005) slow the resting camera creep: use on key-noun stations the planner flags 'not at rest'."""
    d = dict(at=at, pos=pos, aim=aim, lens=lens, subject=subject, framing=framing, hold=hold)
    if shows: d['shows'] = shows
    if lead is not None: d['lead'] = lead
    if isinstance(at, list) and 'word' not in k: d['word'] = at[0]
    d.update(k); return d

class Acts(list):
    """acts = Acts(); acts.act('lustig', W('eiffel'), pose='point_up', face='proud', lead=4)"""
    def act(self, who, at, **k): self.append(dict(who=who, at=at, **k))

TELE = dict(move_s=0.03)          # teleport: appear somewhere else between two cuts
def hide(acts, who, at, **k): acts.act(who, at, exit=True, lead=0, **k)

def anchors(words_json):
    """index of every word as <word>#<n>@<frame> (30 fps): the table you author time anchors from."""
    w = json.load(open(words_json)); c = collections.Counter(); out = []
    for i, x in enumerate(w):
        k = re.sub(r"^[ .,?!\"';:-]+|[ .,?!\"';:-]+$", '', x['w']).lower(); c[k] += 1
        out.append(f"{i}:{k}#{c[k]}@{round(x['s'] * 30)}")
    return out
