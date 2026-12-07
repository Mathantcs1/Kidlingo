import json,sys,os,subprocess
N="9rZ2qRggVagtSfcRWbm4"; G="mdpRX5ndZ28fmYwb5P0J"; S="46Gz2MoWgXGvpJ9yRzmw"
L={
"01-scammer":(S,0.55,"Ma'am, your bank account is HACKED. Read me your card number. Now."),
"02-granny":(G,0.30,"[soft, shaky old voice] Ooh... one moment, dear. [laughs] Fluffy is sitting on my glasses."),
"03-narr":(N,0.40,"[mischievously] This scammer is about to get stuck on the slowest call... of his LIFE."),
"04-narr":(N,0.40,"[whispers] Because grandma isn't a grandma... [curious] She's an AI."),
"05-granny":(G,0.30,"[curious] Now, what do you want me to type, dear? [exhales] I see a button that says... Save As."),
"05b-scammer":(S,0.55,"[sighs] No, ma'am. No."),
"06-narr":(N,0.40,"Every minute he spends on her... he isn't calling YOUR real grandma. [curious] But scammers talk to each other. So what happened... when they worked her out?"),
"07-narr":(N,0.50,"Her name is Daisy. A UK phone network, Oh-Two, switched her on in November, twenty twenty-four."),
"08-narr":(N,0.50,"[mischievously] The trick? They slipped her number onto the lists scammers use to find easy targets. So the scammers... called HER."),
"09-narr":(N,0.50,"She works in three steps. An EAR turns his voice into text. An AI BRAIN, told to play a chatty grandma, writes her answer. Then a VOICE speaks it. Fast enough to keep the chat flowing."),
"10-narr":(N,0.50,"[laughs] She rambles about knitting, her cat, and lemon meringue pie... and hands out FAKE bank details. [excited] Some calls lasted forty minutes."),
"11-narr":(N,0.45,"So what did they do? They recognised her voice... and passed her number around their call centres. [laughs] Grandma went viral. [sarcastic] With criminals."),
"12-narr":(N,0.45,"[curious] But Daisy was just ONE grandma. In Australia, a company called Ah-pah-tay now runs THOUSANDS of fake victims. [excited] It says they've wasted seventeen YEARS of scammers' time."),
"13-narr":(N,0.45,"And the same three steps run every AI phone agent you'll talk to next. Free tools like Whisper, Koh-koh-roh and pipe-cat... let you build one yourself."),
"14-narr":(N,0.45,"Till then, if a caller rushes you... hang up. And call back on a number you trust."),
"15-narr":(N,0.45,"If this made you smile, like it, subscribe for more, and send it to someone who needs the warning. Tell me in the comments what you'd build."),
}
for k in sys.argv[1:]:
    v,st,t=L[k]
    body=json.dumps({"text":t,"model_id":"eleven_v4","voice_settings":{"stability":st,"similarity_boost":0.8}})
    r=subprocess.run(["curl","-s","-o",f"vo/{k}.mp3","-w","%{http_code}","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format=mp3_44100_128","-H","Content-Type: application/json","-d",body],capture_output=True,text=True)
    print(k,r.stdout,os.path.getsize(f"vo/{k}.mp3"),len(t))
