from PIL import Image
im=Image.open('/tmp/duo-uretim/ref/kelime-alt.jpg')
im.crop((180,280,370,450)).resize((1140,1020),3).save('/tmp/duo-uretim/kit3d/refchibi.png')
im=Image.open('/tmp/duo-uretim/ref/10-island.jpg')
im.crop((280,630,500,950)).resize((880,1280),3).save('/tmp/duo-uretim/kit3d/refisl.png')
