from PIL import Image
im=Image.open('/tmp/claude-0/s/958485513561/scratchpad/ref/kelime-alt.jpg')
im.crop((180,280,370,450)).resize((1140,1020),3).save('/tmp/claude-0/s/958485513561/scratchpad/kit3d/refchibi.png')
im=Image.open('/tmp/claude-0/s/958485513561/scratchpad/ref/10-island.jpg')
im.crop((280,630,500,950)).resize((880,1280),3).save('/tmp/claude-0/s/958485513561/scratchpad/kit3d/refisl.png')
