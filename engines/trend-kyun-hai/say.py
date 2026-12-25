import sys,voice,script,runpy
voice.S.clear();voice.S.update(script.S)
src=open('voice.py').read().split("if __name__=='__main__':")[1]
import textwrap;exec(textwrap.dedent(src),vars(voice))
