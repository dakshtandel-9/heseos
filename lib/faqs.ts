// Buyer questions from the SEO question list, answered for the help centre (lib/support.ts places each group in a topic).
// Heseos claims stay within the catalogue (data/products.json), /advantage and lib/support.ts. Prices, motor load limits and
// offline behaviour are not published anywhere on the site, so those answers point to a quote or the team instead of a figure.
import type { SupportAnswer } from './support';

const demo={label:'Book a free demo',href:'/demo'};
const product=(label:string,href:string)=>({label,href});
const switches=product('Explore smart switches','/products/browse/smart-switches-panels');
const locks=product('Explore smart door locks','/products/browse/smart-door-locks');
const lighting=product('Explore smart lighting','/products/browse/smart-lighting');
const energyMeters=product('See energy meters','/products/browse/smart-home-accessories/energy-meters');

export const BASICS_FAQS:SupportAnswer[]=[
 {q:'What is home automation and how does it work?',a:'Home automation lets you control and schedule lights, fans, ACs, curtains, locks and other devices from one system. Smart devices connect to your home network, and an app, a voice assistant, a schedule or a sensor tells them what to do.'},
 {q:'What are the benefits of home automation?',a:'The main benefits are:',list:['Comfort: run several devices with one tap or a voice command.','Security: get alerts and manage your door from your phone.','Energy control: see what you use and switch off what you don’t need.','Convenience: schedules handle everyday routines for you.']},
 {q:'How much does home automation cost?',a:'It depends on the number of rooms, switchboards and devices, and the finishes you choose. Tell us what you want to automate and we’ll send a quote for your home.',link:demo},
 {q:'Is home automation worth the investment?',a:'It is worth it if you will use the comfort, security and energy control every day. You can start with one room or a few devices, see how it fits your routine, then add more.'},
 {q:'What are the different types of home automation systems?',a:'They are usually grouped in two ways:',list:['By connection: wired systems use dedicated control cables; wireless systems use Wi-Fi, Zigbee or Bluetooth.','By installation: retrofit systems upgrade existing switchboards; new-build systems are planned with the electrical work.'],note:'Heseos makes wireless, Wi-Fi-based products for both existing and new homes.'},
 {q:'How do I make my existing home a smart home?',a:'Start with what you use most, usually lights, fans and the AC:',ordered:true,list:['List the rooms and appliances you want to control.','Choose retrofit modules, smart modular switches or touch panels for your switchboards.','Add an IR blaster for the AC and TV, then locks, sensors or curtains.','Set up scenes and schedules in the app.'],link:demo},
 {q:'Can I automate my home without changing existing wiring?',a:'Often, yes. Heseos retrofit modules fit behind your existing switchboard, and smart modular switches keep your existing plates. Curtain motors need their own cable provision. We check your boards before recommending products.'},
 {q:'What is the difference between smart home and home automation?',a:'A smart home is a home with connected devices you can control. Home automation is what makes those devices act together or on their own, through schedules, sensors and scenes. Most modern systems do both.'},
 {q:'Which is the best home automation system for a modern home?',a:'The best one fits your wiring, controls everything from one app, works with your voice assistant, lets you add devices later and comes with local installation and support. Try a system in person before you decide.',link:demo},
 {q:'How does a smart home automation system work?',a:'You give a command by touch, app, voice, schedule or sensor. The system sends it to the right device, which switches, dims, opens or locks, and the app shows the new status.'},
 {q:'Can I control my entire home from my smartphone?',a:'You can control every connected device from the Heseos app, including switches, fans, curtains, plugs, supported locks and remote-controlled appliances. Anything not connected stays manual.',link:product('See the Heseos app','/app#customer')},
 {q:'Does home automation increase property value?',a:'It can make a home more attractive to buyers and tenants, but no fixed increase is guaranteed. It depends on the property, the location and the quality of the installation.'},
 {q:'Is home automation suitable for apartments?',a:'Yes. Wireless retrofit products suit apartments well because they work with existing switchboards and avoid major civil work.'},
 {q:'Can I install home automation in an existing house?',a:'Yes. Retrofit modules, smart modular switches, plugs and IR blasters are all made for homes that are already built. Touch panels can replace existing switchboards too.'},
 {q:'What should I consider before choosing a home automation company?',a:'Ask about:',list:['A live demonstration of the products.','Compatibility with your wiring, appliances and voice assistant.','Who installs the system and who supports it later.','Written warranty and service charges.','Data security and software updates.','How easily you can add more devices.']},
];

export const SWITCH_FAQS:SupportAnswer[]=[
 {q:'What are smart switches?',a:'Smart switches are switches you can control by hand and also from an app, by voice or on a schedule. They make the lights, fans and appliances wired to them smart.',link:switches},
 {q:'How do smart switches work?',a:'A small module in the switch connects to your Wi-Fi. When you tap the switch, use the app or give a voice command, the module turns the circuit on or off.'},
 {q:'Can I convert normal switches into smart switches?',a:'Yes. A Heseos retrofit module fits behind your existing switchboard, so your current switches stay in place. You can also swap the switches for smart modular ones and keep your plates.'},
 {q:'Can smart switches be installed without breaking walls?',a:'Retrofit modules and smart modular switches normally use the existing switchboard, so walls don’t need breaking. Touch panels need a metal gang box at least 1.75 inches deep; if yours is different, some work may be needed.'},
 {q:'Do smart switches require new electrical wiring?',a:'Often not, because they use the wiring already at the switchboard. Our team checks the wiring and loads at your site before confirming.'},
 {q:'Can I control existing lights using my smartphone?',a:'Yes. Once the switch is smart, the ordinary light connected to it can be turned on and off from the Heseos app.'},
 {q:'What is retrofit home automation?',a:'Retrofit home automation adds smart control to the switchboards and appliances you already have, instead of replacing everything. Heseos retrofit modules come in 1 to 6 module versions.',link:product('See the retrofit module','/products/browse/smart-switches-panels/retrofit-modules')},
 {q:'What is the difference between traditional switches and smart switches?',a:'Both turn a circuit on and off, but smart switches do more:',table:[['Feature','Traditional','Smart'],['Control by hand','Yes','Yes'],['App and voice control','No','Yes'],['Schedules and scenes','No','Yes'],['Control when away','No','Yes, with internet']]},
 {q:'Do smart switches work without the internet?',a:'Smart switches are generally designed to keep working by hand at the wall. App control from outside the home and cloud voice assistants need the internet. Ask us how your chosen model behaves offline.'},
 {q:'Can smart switches work with existing switchboards?',a:'Yes. Retrofit modules are made for the switchboards you already have, and smart modular switches fit existing modular plates.'},
 {q:'Are smart switches safe for everyday use?',a:'Yes, when they are matched to the electrical load and installed by an authorised person. Heseos switches include surge protection. Never open or wire a switchboard yourself.'},
 {q:'Can I control multiple switches from one app?',a:'Yes. All your Heseos switches appear in one app, and you can group them in scenes to run several with one tap.'},
];

export const LIGHTING_FAQS:SupportAnswer[]=[
 {q:'What is smart lighting automation?',a:'It is lighting that you control from an app or by voice, and that can also follow schedules, scenes or sensors on its own.',link:lighting},
 {q:'How does automated lighting work?',a:'Smart switches or smart lights receive a command from a schedule, a scene or a sensor. For example, a presence sensor can turn lights on when someone enters and off when the room is empty.'},
 {q:'Can I control lights remotely?',a:'Yes. You can check and switch connected lights from the Heseos app at home or away, as long as your phone and home are online.'},
 {q:'Can I schedule lights to turn on and off automatically?',a:'Yes. Set schedules in the Heseos app, or create auto turn-off timers.'},
 {q:'Can smart lights be controlled using Alexa?',a:'Yes. Heseos works with Amazon Alexa, so you can switch connected lights by voice.'},
 {q:'Can I control lighting through Google Home?',a:'Yes. Heseos works with Google Home for voice control of connected lights.'},
 {q:'What is scene-based lighting automation?',a:'A scene sets several lights and devices together. A movie scene, for example, can dim the living room and close the curtains with one tap.'},
 {q:'Can I automate lights according to sunrise and sunset?',a:'Yes. The Heseos app supports sunrise and sunset automation, so lights can follow the daylight as it changes through the year.'},
 {q:'How can smart lighting reduce electricity consumption?',a:'It cuts waste: lights turn off when rooms are empty, dim when full brightness isn’t needed and follow schedules. Actual savings depend on your lights and habits.'},
 {q:'What is the difference between smart bulbs and smart switches?',a:'A smart bulb makes one bulb smart and needs its wall switch left on. A smart switch makes everything on that circuit smart, works with ordinary lights and can still be used by hand.'},
 {q:'Can I control the brightness of lights using my phone?',a:'Yes, with dimmable lights and a compatible control. Heseos offers a light on/off module with dimmer, and IoT versions of our COB downlights support dimming.'},
 {q:'Is smart lighting suitable for luxury homes and hotels?',a:'Yes. Scenes, dimming and tunable white light help set the mood in each space, while schedules and sensors turn lights off when they aren’t needed.'},
];

export const SECURITY_FAQS:SupportAnswer[]=[
 {q:'What is a smart door lock?',a:'A smart door lock opens without a traditional key, using a fingerprint, password, RFID card, app, OTP or face recognition, depending on the model.',link:locks},
 {q:'How do smart door locks work?',a:'The lock checks your fingerprint, code, card or app command. If it matches an authorised user, a small motor releases the lock. Most run on batteries.'},
 {q:'Are smart locks more secure than traditional locks?',a:'They remove the risk of lost or copied keys and can record access. Overall security still depends on the lock model, the door, correct installation, and strong passwords.'},
 {q:'Can I unlock my door using my smartphone?',a:'Yes, on models with app unlocking. The Smart Lever Door Lock uses Bluetooth, so your phone must be nearby.'},
 {q:'Can smart locks be controlled remotely?',a:'Some models can, when the lock and your phone are online. Bluetooth-only control works nearby. Tell us if remote access matters and we’ll suggest a suitable model.'},
 {q:'What happens if the internet stops working?',a:'Unlocking at the door, such as by fingerprint, password or card, is generally handled by the lock itself. Remote control and phone alerts need the internet. Some models also have a mechanical key for backup.'},
 {q:'Can I give temporary access to guests?',a:'Yes. On supported models, you can generate a password or OTP and share it, so you don’t need to hand over a key.'},
 {q:'What is the difference between a digital door lock and a smart door lock?',a:'A digital lock opens with a code, card or fingerprint at the door. A smart lock adds a connection, so you can use an app, share access and receive alerts.'},
 {q:'Can I monitor who enters my home?',a:'Yes. Supported locks give access alerts and an access record, and a video door phone or smart doorbell shows you who is at the entrance.'},
 {q:'How does a smart video door phone work?',a:'A camera and microphone at the door send live video and audio to you when a visitor calls. Heseos IP video door phones use your internet network and integrate with your smart home.'},
 {q:'Can I see visitors on my smartphone when I am away?',a:'Yes, with the Heseos Smart Doorbell. It has a 130° HD camera, night vision and two-way talk through the Heseos app. The doorbell and your phone both need the internet.'},
 {q:'Can smart locks be integrated with a home automation system?',a:'Yes. Compatible locks can sit in the same app as your other devices. We’ll confirm the features available on the model you choose.'},
];

export const CURTAIN_FAQS:SupportAnswer[]=[
 {q:'What is automatic curtain automation?',a:'It uses a motor to open and close curtains or blinds by remote, app, voice or schedule instead of by hand.',link:product('See curtain and blind motors','/products/browse/automation-controls/curtain-automation')},
 {q:'How do motorized curtains work?',a:'A quiet motor moves the curtain along a track, or rolls a blind up and down. The Heseos motor mounts on the ceiling or wall and stops if something blocks it.'},
 {q:'Can I open and close curtains using my smartphone?',a:'Yes. You can control Heseos curtain motors from the app, and group several motors to move together.'},
 {q:'Can curtains be controlled using Alexa or Google Assistant?',a:'Yes. Heseos curtain motors support voice control through Amazon Alexa and Google Home.'},
 {q:'Can I schedule curtains to open automatically in the morning?',a:'Yes. Set a schedule in the Heseos app and the curtains open at the time you choose.'},
 {q:'Can existing curtains be converted into motorized curtains?',a:'Often the fabric can be reused, but the track usually needs to suit the motor. Plan for a four-core cable and a pelmet of at least 6 × 6 inches. We check this at your site.'},
 {q:'Are motorized curtains suitable for large windows?',a:'Yes, they are especially useful for wide or tall windows. The motor and track must be chosen for the width and fabric weight, so share your measurements with us.'},
 {q:'How much weight can an automatic curtain motor support?',a:'It depends on the motor model, the track and the curtain layout. Send us the window width, height and fabric type, and we’ll confirm a suitable motor before you order.'},
 {q:'Do smart curtains work during a power failure?',a:'A mains-powered motor needs electricity, so it won’t run in a power cut unless it is on an inverter or other backup. Ask us about moving your chosen model by hand.'},
 {q:'What are the benefits of automated curtains?',a:'They are easy to use on large or hard-to-reach windows, give privacy on a schedule, help manage daylight and heat, and can be part of scenes such as morning or movie time.'},
];

export const VOICE_FAQS:SupportAnswer[]=[
 {q:'Can I control my entire home using voice commands?',a:'You can use voice for connected devices that your assistant supports, such as lights, fans, plugs and curtains. The commands available vary by device and assistant.'},
 {q:'How does Alexa home automation work?',a:'You link your Heseos account in the Alexa app and Alexa finds your devices. When you speak, Alexa sends the command to the device through the internet.'},
 {q:'How does Google Home automation work?',a:'You link your Heseos account in the Google Home app and assign devices to rooms. You can then control them by voice or from Google Home.'},
 {q:'Can Apple Siri control smart home devices?',a:'Yes. The Heseos app works with Siri through Siri Shortcuts, so you can run actions by voice from your Apple device.'},
 {q:'Can I control lights, fans, curtains, and locks using Alexa?',a:'Lights, fans and curtains connected to Heseos can be controlled with Alexa. Lock features depend on the model, and voice unlocking may be limited for security. We’ll confirm this for your lock.'},
 {q:'Can I control my home automation system without touching switches?',a:'Yes. Use the app, your voice, schedules or sensors. The switches at the wall stay available for everyone at home.'},
 {q:'Can multiple smart assistants work with one home automation system?',a:'Yes. Heseos works with Google Home, Amazon Alexa and Apple Siri, so family members can use the assistant they prefer.'},
 {q:'What is the difference between Alexa and Google Home for smart homes?',a:'Both control lights, fans and other devices by voice and support routines. The main differences are the speakers, apps and services around them. Choose the one your family already uses; Heseos works with both.'},
];

export const COST_FAQS:SupportAnswer[]=[
 {q:'How much does home automation cost for a 1 BHK apartment?',a:'The price depends on the switchboards and devices you choose. A 1 BHK usually needs the fewest, so starting with lights, fans and the AC keeps it simple. Share your layout for an exact quote.',link:demo},
 {q:'How much does home automation cost for a 2 BHK apartment?',a:'It depends on how many switchboards, ACs and curtains you want to automate across the rooms. We quote after understanding your layout, so you pay only for what you need.',link:demo},
 {q:'How much does home automation cost for a 3 BHK apartment?',a:'The number of rooms, the type of switches and extras such as locks, curtains and sensors set the price. Ask for a room-by-room quote so you can compare options.',link:demo},
 {q:'How much does luxury home automation cost?',a:'Luxury projects are priced individually. Premium panels, screen control panels, motorised curtains, lighting scenes and security all affect the total. We prepare a quote around your design.',link:demo},
 {q:'Is wireless home automation cheaper than wired automation?',a:'In an existing home it usually is, because it avoids new control cables and civil work. In a new building the gap can be smaller, so compare complete quotes including installation.'},
 {q:'How long does home automation installation take?',a:'A single switchboard takes about 15–20 minutes, and a standard home about 2–4 hours. Larger homes, curtains and custom work take longer.'},
 {q:'Can home automation be installed in an already furnished home?',a:'Yes. Retrofit modules, smart modular switches, plugs and IR blasters suit furnished homes because they need little or no civil work.'},
 {q:'Do home automation systems require maintenance?',a:'Very little. Keep the app and devices updated, replace or charge batteries in locks and doorbells, and keep your Wi-Fi reliable. If something goes wrong, raise a ticket in the Heseos app.'},
 {q:'What is included in a complete home automation package?',a:'There is no single fixed list. A complete package can include:',list:['Smart switches or touch panels for lights and fans.','AC and TV control.','Curtain or blind motors.','Door lock, video door phone and sensors.','Energy monitoring.','Installation, app setup and voice assistant setup.'],note:'Your quote lists exactly what is included.'},
 {q:'Can I automate my home room by room?',a:'Yes. Start with one room and add others later in the same Heseos app.'},
 {q:'What is the cost of automating lights, fans, and curtains?',a:'Lights and fans are priced by the switchboards and loads; curtains by the number of windows, their size and the motor. Send us these details for a quote.',link:demo},
 {q:'What should be included in a home automation quotation?',a:'Check that it lists:',list:['Each product, model, finish and quantity.','Installation and setup.','Any wiring, civil or curtain track work, and who does it.','GST, delivery and payment terms.','Warranty and service charges after handover.']},
];

export const ENERGY_FAQS:SupportAnswer[]=[
 {q:'What is a smart energy monitoring system?',a:'It measures the electricity you use and shows it in an app, so you can see usage in real time and get warnings when it goes too high.',link:energyMeters},
 {q:'How can I monitor electricity consumption in my home?',a:'Use an energy meter to track the supply, or a Smart Plug to track one appliance. Both show usage in the Heseos app.'},
 {q:'Can home automation reduce electricity bills?',a:'It can, by turning off what isn’t needed and showing where power goes. The saving depends on your appliances, tariff and habits, so we don’t promise a fixed figure.'},
 {q:'How do smart energy meters work?',a:'The meter measures electricity on your supply and sends the readings over Wi-Fi to the app. Heseos meters can warn you when usage crosses a limit you set.'},
 {q:'Can I monitor electricity usage through a smartphone?',a:'Yes. The Heseos app shows readings from connected energy meters and Smart Plugs, even when you are away.'},
 {q:'How can I identify appliances consuming excessive electricity?',a:'Connect a suitable appliance to a Smart Plug and compare its usage over a few days. For the whole home, watch how the meter reading changes as you switch large appliances on and off.'},
 {q:'Can smart home automation help save energy?',a:'Yes. Schedules, presence sensors, dimming and turn-off timers all cut the time that lights and appliances run without being needed.'},
 {q:'Can I automatically turn off appliances when they are not in use?',a:'Yes. Use a schedule, an auto turn-off timer or a presence sensor. Leave out appliances that must stay on, such as fridges and medical equipment.'},
];

export const COMMERCIAL_FAQS:SupportAnswer[]=[
 {q:'What is hotel room automation?',a:'It connects a room’s lights, AC, curtains and other devices so guests can control them easily and staff can avoid wasting energy in empty rooms.'},
 {q:'How does smart hotel room automation work?',a:'Smart panels, sensors and controllers in the room work together. A welcome scene can turn on lights and open curtains, and a presence sensor can switch devices off when the room is empty.'},
 {q:'How can hotels automate lighting and air conditioning?',a:'Use smart switches for lights, an IR blaster for compatible ACs, and presence sensors or schedules to run them. Central AC systems need a separate check.'},
 {q:'Can hotel guests control room settings using a smartphone?',a:'It is possible, but guest access needs to be planned for each property. Many hotels prefer simple in-room panels, which need no app. Tell us how you want guests to use the room.'},
 {q:'What are the benefits of smart automation in hotels?',a:'Guests get easier room control, and the hotel gets less energy waste, consistent room scenes and better visibility of usage.'},
 {q:'What is commercial building automation?',a:'It is the automatic control and monitoring of lighting, cooling, access and energy use in offices, shops, hotels and other buildings.'},
 {q:'How can offices reduce electricity consumption through automation?',a:'Turn lights and ACs off after hours with schedules, use presence sensors in meeting rooms and corridors, and track usage with energy meters to find waste.'},
 {q:'Can multiple rooms be controlled through one automation system?',a:'Yes. Rooms and devices can be managed in one Heseos app, with scenes and schedules for each space.'},
 {q:'What is centralized building automation?',a:'It brings the monitoring and control of many rooms or systems into one place, so a team can manage lighting, cooling and energy without visiting each room.'},
 {q:'How can smart automation improve hotel guest experiences?',a:'A welcome scene, bedside control of lights and curtains, and a comfortable temperature make a stay feel effortless. Controls should stay simple enough to use without instructions.'},
];

export const TECHNICAL_FAQS:SupportAnswer[]=[
 {q:'What is the difference between wired and wireless home automation?',a:'The main difference is how devices receive commands:',table:[['','Wired','Wireless'],['Connection','Dedicated control cables','Wi-Fi, Zigbee or Bluetooth'],['Best suited to','New builds and major renovations','Existing and new homes'],['Installation','Planned with the wiring','Quicker, with little civil work'],['Adding devices','May need new cables','Usually easier']]},
 {q:'What is Zigbee home automation?',a:'Zigbee is a low-power wireless standard in which devices can pass signals to each other. It usually needs a hub or gateway to connect to your app.'},
 {q:'What is Wi-Fi-based home automation?',a:'Devices connect through your Wi-Fi network, usually without a separate hub. Heseos smart products are mainly Wi-Fi-based, so good coverage in every room matters.'},
 {q:'What is the difference between Zigbee, Wi-Fi and Bluetooth automation?',a:'Each suits a different job:',table:[['','Zigbee','Wi-Fi','Bluetooth'],['Hub','Usually needed','Usually not needed','Not needed nearby'],['Power use','Low','Higher','Low'],['Remote access','Through a hub','Through the router','Needs a gateway'],['Typical use','Sensors, lights','Switches, plugs, cameras','Locks, nearby control']]},
 {q:'What is an IR blaster in home automation?',a:'It sends the same infrared signals as a remote, so your phone can control an AC, TV or other remote-controlled appliance. The Heseos IR blaster runs from any USB outlet.',link:product('See the IR blaster','/products/browse/smart-home-accessories/ir-blasters')},
 {q:'Can I control my existing AC using a smart home system?',a:'Yes, if it has an infrared remote. An IR blaster in the same room can control it. A 16 A Smart Plug can also switch a suitable plug-in AC on or off and track its energy use.'},
 {q:'How does a smart fan controller work?',a:'It replaces the regular regulator and changes the fan’s speed by touch, app or voice. The Heseos fan regulator module fits existing modular plates. BLDC fans have their own controller, so they are controlled differently.'},
 {q:'Can home automation work without an internet connection?',a:'Partly. Manual control at the wall generally continues, but remote access, phone alerts and cloud voice assistants need the internet. Ask us about schedules and app control on your chosen products.'},
 {q:'What happens to smart home devices during a power failure?',a:'Mains-powered devices stop until power returns or your inverter takes over. Battery-powered locks keep working. After a power cut, devices need the Wi-Fi router back on to reconnect.'},
 {q:'Is home automation secure from hackers?',a:'No connected system is completely risk-free, but good protection lowers the risk. Heseos uses TLS encryption in transit, AES-256 encryption for stored data and secure software updates. Use a strong Wi-Fi password and share home access carefully.',link:product('See how we protect data','/advantage#security')},
 {q:'How do smart home devices communicate with each other?',a:'They exchange messages over a wireless or wired network, either through a router, a hub or a cloud service. That is how a sensor can turn on a light.'},
 {q:'Can different brands of smart devices work together?',a:'Often, if they support the same voice assistant or standard. Heseos works with Google Home, Amazon Alexa and Apple Siri. Check compatibility before mixing brands in one scene.'},
 {q:'What is a smart home ecosystem?',a:'It is the group of devices, apps and voice assistants that work together in your home. With Heseos, all our smart products are managed in one app.'},
 {q:'Can I expand my home automation system in the future?',a:'Yes. You can add more Heseos devices and rooms to the same app. If you are renovating, plan cables for curtains and suitable gang boxes now.'},
 {q:'What is the difference between centralized and decentralized home automation?',a:'A centralized system depends on one main controller. In a decentralized system, each device has its own intelligence, so a fault in one usually doesn’t stop the others.'},
];

export const HESEOS_FAQS:SupportAnswer[]=[
 {q:'What makes Heseos Technologies different from other home automation companies?',a:'Heseos brings hardware, software and service together:',list:['Products made in India.','One app for every Heseos device.','Options for existing switchboards as well as new homes.','Installation and support, with tickets raised in the app.'],link:product('The Heseos Advantage','/advantage')},
 {q:'What home automation solutions does Heseos Technologies offer?',a:'Our range covers:',list:['Touch panels, retrofit modules and smart switches.','Door locks, video door phones and sensors.','Smart lighting and BLDC fans.','Smart plugs, IR blasters, energy meters and curtain motors.'],link:product('Explore products','/products')},
 {q:'Can Heseos automate an existing home without rewiring?',a:'Often, yes. Our retrofit modules work with your existing switchboards and switches. We check your wiring first, because some products, such as curtain motors, need their own cable.'},
 {q:'Does Heseos offer home automation for 1, 2 and 3 BHK apartments?',a:'Yes. We plan around your rooms, switchboards and budget, so the same range works for a 1, 2 or 3 BHK apartment and for larger homes.'},
 {q:'Can I control my Heseos smart home remotely?',a:'Yes. Use the Heseos app on iPhone or Android to check and control supported devices wherever you have internet.'},
 {q:'Is Heseos home automation compatible with Alexa and Google Home?',a:'Yes. Heseos works with Amazon Alexa, Google Home and Apple Siri.'},
 {q:'Can Heseos automate lights, fans, curtains and door locks?',a:'Yes, we offer products for all four. Features vary by model, especially for door locks, and we confirm them with your quote.'},
 {q:'Does Heseos provide home automation installation?',a:'Yes. Authorised Heseos personnel fit the products, then set them up and connect them in the app.'},
 {q:'Can I get a home automation demonstration before purchasing?',a:'Yes, and it is free. See the products working and get advice for your rooms and wiring.',link:demo},
 {q:'Can Heseos provide customized home automation solutions for luxury homes?',a:'Yes. We can combine premium panels and finishes, lighting scenes, curtains, security and screen control panels to suit your interiors.',link:demo},
 {q:'Does Heseos offer automation solutions for hotels and offices?',a:'Yes. Heseos makes products and services for homes, hotels, offices and buildings.',link:product('See our projects','/projects')},
 {q:'How can I get a home automation quotation from Heseos?',a:'Select Request a quote on any product page, book a free demo or message us on WhatsApp. Share your city, layout and the devices you want to automate.',link:demo},
];
