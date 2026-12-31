import json
G={
'gold':'popcorn cheese croissant trophy star crown coins sun sunrise lightbulb banana key gavel candy-cane badge-check medal zap flashlight lamp lamp-desk lamp-ceiling egg-fried egg duck receipt banknote ticket fan megaphone siren tractor castle landmark hot-air-balloon wheat pizza donut battery-full folder-check car-taxi-front drum hourglass bell sticky-note chess-knight hand-coins award',
'mint':'luggage leaf leafy-green sprout trees tree-palm tree-deciduous broccoli turtle tent flower-2 salad bug backpack check circle-check goal wallet calculator map-pinned signpost bot table-2 shapes music list-music list list-checks clipboard-list shopping-basket balcony gamepad-2 plug plug-zap repeat bridge',
'sky':'bed bed-single bed-double waves-horizontal waves-ladder fish ship sailboat cloud cloud-rain cloud-fog cloud-lightning droplet droplets glass-water snowflake umbrella shower-head bath plane globe wind thermometer thermometer-snowflake washing-machine cap mountain mountain-snow refrigerator headphones phone phone-call smartphone tv video volume-2 volume-x bike bus train-front laptop wifi wifi-off ice-skate shell sport-shoe toothbrush syringe toilet mail stethoscope robot-vacuum credit-card camera car shield swords sword cinema eye-off radio cable tornado',
'violet':'moon ghost telescope rocket grape wand-sparkles sparkles book book-open library notebook notebook-pen amphora brain gem disc-3 infinity glasses hat-glasses perfume-bottle palette drama wardrobe zzz message-circle messages-square message-square dices playing-cards jacket shirt sofa armchair layers archive undo-2 building-2 building-complex hotel mic mic-vocal podcast film magnet image images search eye alarm-clock-off circle-help person-arms-spread puzzle scroll skull lock flask-conical rabbit heart-crack',
'cream':'coffee soup milk cooking-pot bowl-chopsticks chef-hat utensils utensils-crossed panda cat dog house bone paw-print feather store scale package package-open bean',
'cocoa':'chocolate-bar cookie nut guitar piano sandwich hamburger beef drumstick squirrel briefcase hammer bomb door-open trash trash-2 broom wrench shopping-bag compass flame-kindling',
'red':'heart heart-handshake heart-pulse hand-heart cherry apple rose flame gift balloon volcano party-popper cake shrimp thermometer-sun alarm-clock x circle-x activity calendar-heart bird roller-coaster',
'rose':'cake-slice flower candy cup-soda ice-cream-cone ferris-wheel sticker baby share-2 toy-brick graduation-cap smile laugh fishing-hook clapperboard map person-running'}
P={}
for k,v in G.items():
    for n in v.split(): P.setdefault(n,k)
P['carrot']=P['citrus']='gold'
json.dump(P,open('/tmp/duo-uretim/telepathy/pal.json','w'))
