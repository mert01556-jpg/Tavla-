import subprocess,sys
for i in sys.argv[2].split(","): subprocess.run([sys.executable,"run.py",i,sys.argv[1]])
