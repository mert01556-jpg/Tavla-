from zeyrek import MorphAnalyzer
m=MorphAnalyzer(); it=m.lexicon.items if not callable(m.lexicon.items) else m.lexicon.items()
i=[x for x in it if x.lemma=='gitmek'][0]
for ms in [['Prog1','Past'],['Prog1','Past','A1sg'],['Narr','Past'],['Aor','Past','A1sg'],['Fut','Past','A1sg'],['Aor','Cond'],['Aor','Cond','A1pl'],['Past','Cond'],['Prog1','Cond','A1sg'],['Desr','Past','A1sg'],['Neg','Prog1','Past'],['Unable','Prog1','A1sg'],['Neg','Aor','A2sg'],['PresPart','Acc'],['PresPart','A3pl','Dat'],['PastPart','P1sg','Acc'],['PastPart','A3pl','P1sg'],['PastPart','P3sg','Acc'],['PastPart','P3pl'],['FutPart','P1sg'],['FutPart','P1sg','Acc'],['Neg','PastPart','P1sg'],['Narr','Cond'],['Prog1','Narr'],['Aor','Narr'],['Unable','ByDoingSo'],['Able','Aor','A2sg'],['Neces','Past'],['SinceDoingSo'],['Able','Aor','Past'],['Fut','Cond']]:
    try: print(ms,[a.word for a in m.generate_from_item(i.id_,ms)])
    except Exception as e: print(ms,'HATA',e)
i=[x for x in it if x.lemma=='güzel'][0]
for ms in [['Zero','Past'],['Past'],['Zero','Past','A1sg'],['Zero','Pres','Cop'],['Zero','Pres','A2sg'],['Loc','Rel']]:
    try: print(ms,[a.word for a in m.generate_from_item(i.id_,ms)])
    except Exception as e: print(ms,'HATA',e)
