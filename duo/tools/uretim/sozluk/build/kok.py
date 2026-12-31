import pickle,json
form,lem,der,P,base=pickle.load(open('out.pkl','rb')); F=pickle.load(open('fr.pkl','rb'))[0]
L=sorted((w for w in form if w in F and w not in lem and form[w]),key=lambda w:-F[w])[:6000]
json.dump([[w,sorted(form[w])] for w in L],open('kok.json','w'),ensure_ascii=False)
