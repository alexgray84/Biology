'use strict';
(() => {
const playerData = {"manifest":{"version":1,"title":"The Missing North Star","startRoom":"gallery","openingExhibit":"dispatch-briefing","rooms":{"gallery":{"label":"Beacon Gallery","background":"rooms/gallery-v2.webp","alt":"An empty built-in glass cradle with a red front seal, an access hatch in the back and a cream card at its base. The interior inspection pane is on the left.","hotspots":[{"id":"display-card","label":"Display card","x":0.5,"y":0.62,"exhibits":["gallery-display-card"]},{"id":"display-seal","label":"Display front seal","x":0.49,"y":0.46,"exhibits":["gallery-front-seal"]},{"id":"gallery-window","label":"Inspection window","x":0.15,"y":0.48,"exhibits":["y8-pane-test"]},{"id":"rear-hatch","label":"Rear hatch frame","x":0.56,"y":0.54,"exhibits":[]},{"id":"indicator","label":"Display indicator and test panel","x":0.45,"y":0.69,"exhibits":[]}],"ambientAudio":"station-wind"},"dispatch":{"label":"Dispatch","background":"rooms/dispatch.webp","alt":"A desk with monitors, a radio microphone and a case board in front of snow-covered windows.","hotspots":[{"id":"terminal","label":"Dispatch terminal","x":0.48,"y":0.45,"exhibits":["station-map","cradle-load-record","broadcast-record","y8-reindeer-alert","y8-recovery-clearance"]},{"id":"radio","label":"Radio and interviews","x":0.72,"y":0.58,"exhibits":["gallery-witness","mara-initial-interview","kit-initial-interview","noor-initial-interview","mara-final-interview","dispatch-retest"]},{"id":"evidence-board","label":"Case board","x":0.74,"y":0.25,"exhibits":["case-board","y8-witness-photo"]}]},"carol-hall":{"label":"Carol Hall","background":"rooms/carol-hall-v2.webp","alt":"A repaired white star and a red-filtered lamp stand on the rehearsal stage. A reindeer cutout is behind them, and a cracker and programme sit on the side table.","hotspots":[{"id":"programme","label":"Rehearsal programme","x":0.08,"y":0.76,"exhibits":["carol-programme"]},{"id":"cracker-table","label":"Cracker remains","x":0.21,"y":0.72,"exhibits":["cracker-remains","rehearsal-recording"]},{"id":"stage","label":"Stage props and cues","x":0.55,"y":0.42,"exhibits":["stage-prop-repair","y8-rudolph-cue"]},{"id":"hall-files","label":"Kitchen and flight schedules","x":0.91,"y":0.48,"exhibits":["y8-menu-register","y8-kitchen-docket","y8-kitchen-sample","y8-warm-up-schedule"]}]},"service-passage":{"label":"Service Passage","background":"rooms/service-passage.webp","alt":"A covered trolley and clipboard beside a maintenance hatch, with a camera high on the wall.","hotspots":[{"id":"clipboard","label":"Trolley clipboard","x":0.2,"y":0.46,"exhibits":["transfer-slip"]},{"id":"covered-trolley","label":"Covered trolley and equipment tag","x":0.37,"y":0.67,"exhibits":["ring-trolley"]},{"id":"hatch-terminal","label":"Hatch reader and trolley recorder","x":0.62,"y":0.43,"exhibits":["rear-hatch-access-log","y8-trolley-journey"]},{"id":"camera","label":"Camera archive","x":0.71,"y":0.14,"exhibits":["corridor-camera"]}],"ambientAudio":"station-wind"},"engineering":{"label":"Engineering Store","background":"rooms/engineering.webp","alt":"A workbench with a circuit rig, microscope, sample trays and a spring stand.","hotspots":[{"id":"test-rig","label":"Electrical and vibration test bench","x":0.21,"y":0.58,"exhibits":[]},{"id":"sample-bench","label":"Microscope and sample files","x":0.58,"y":0.54,"exhibits":["y8-reference-cells"]},{"id":"equipment-records","label":"Engineering drawings and test records","x":0.76,"y":0.29,"exhibits":["maintenance-drawing","y8-passage-distances","y8-recovery-record","y8-beacon-alignment-report"]},{"id":"spring-rig","label":"Spring calibration rig","x":0.91,"y":0.48,"exhibits":[]}]},"quarantine":{"label":"East quarantine alcove","background":"rooms/quarantine.webp","alt":"Two closed green steel lockers side by side, next to a small intake reader.","hotspots":[{"id":"locker-intake","label":"Locker intake reader","x":0.71,"y":0.39,"exhibits":["y8-alcove-loads"]},{"id":"locker-q2","label":"Locker Q2","x":0.4,"y":0.49,"exhibits":["y8-intake-label"]},{"id":"locker-q3","label":"Locker Q3","x":0.57,"y":0.49,"exhibits":["recovered-beacon","mara-safety-report"]}]}},"exhibitImages":{"corridor-camera":{"src":"props/corridor-camera-v2.webp","alt":"Mara, in her green-and-brown flight jacket, pushes a covered brass-framed trolley past the hatch. The cover conceals the load and the trolley stencil."},"cracker-remains":{"src":"props/cracker-remains.webp","alt":"Two torn halves of a Christmas cracker and a gold paper crown on the rehearsal table."},"gallery-display-card":{"src":"props/gallery-display-card.png","alt":"Display card for the North Star. The reverse lists serial NS-2412 and mass 6.0 kg."},"recovered-beacon":{"src":"props/recovered-beacon-v2.webp","alt":"A brass guidance beacon with a frosted star-shaped lens and paper tag sits in a shallow tray inside a green locker. The exhibit text gives the serial."},"ring-trolley":{"src":"props/ring-trolley.png","alt":"Exactly five outlined rings above the equipment plate TR-05."},"transfer-slip":{"src":"props/transfer-slip.png","alt":"Transfer slip for the Day Five trolley. Destination east quarantine alcove. Receiving locker listed on the intake record."},"y8-intake-label":{"src":"props/y8-intake-label.png","alt":"Cropped label, per 100 g: fat 14.0 g, carbohydrate 58.0 g, fibre 3.2 g. The item name and lot number are hidden."},"y8-kitchen-sample":{"src":"props/y8-kitchen-sample.png","alt":"Sample K-08 shows adjoining polygonal cells, straight boundaries, and small green ovals near the cell edges."},"y8-pane-test":{"src":"props/y8-pane-test.png","alt":"Three candidate sightlines through the inspection pane. The exhibit gives the ray paths as readable geometry."},"y8-reference-cells":{"src":"props/y8-reference-cells.png","alt":"Schematic plant, animal and bacterial reference fields, each with a scale bar. Full structure descriptions are in the exhibit."},"y8-trolley-journey":{"src":"props/y8-trolley-journey.png","alt":"Distance–time trace for TR-05, starting at the camera checkpoint. The exhibit lists all plotted points."},"carol-programme":{"src":"props/carol-programme.png","alt":"Rehearsal programme with numbered gifts from The Twelve Days of Christmas and a line of matching marks for each day."},"station-map":{"src":"props/station-map.png","alt":"Dispatch connects to the Beacon Gallery and Carol Hall. The Gallery connects to Carol Hall and the Service Passage. The Service Passage leads to the Engineering Store and east quarantine alcove."},"gallery-front-seal":{"src":"details/gallery-front-seal.webp","alt":"Close-up of the Beacon Gallery display case front join showing an unbroken crimson-and-gold tamper seal strip beside the brass handle."},"maintenance-drawing":{"src":"props/maintenance-drawing.png","alt":"Side section showing the unbroken front seal, rear service hatch and load sensor beneath the cradle."},"y8-passage-distances":{"src":"props/y8-passage-distances.png","alt":"Measured route strip from camera 2. The trolley bay is at 4 metres, the Engineering doorway at 8 metres and the east quarantine intake at 12 metres."},"y8-rudolph-cue":{"src":"props/y8-rudolph-cue.png","alt":"Rehearsal cue sheet showing the red filter and white prop during Rudolph’s entrance at 20:46:07."},"y8-witness-photo":{"src":"props/y8-witness-photo.webp","alt":"A red patch appears on a brass rail as seen through the inspection pane. The measured rail position is available in the observation record."},"stage-prop-repair":{"src":"props/stage-prop-repair.webp","alt":"A plain matt white five-pointed stage star on a black stand on the props table. One point has a neat taped repair."}},"audio":{"dispatch-briefing":{"src":"audio/dispatch-briefing.mp3","captions":"audio/dispatch-briefing.vtt","exhibit":"dispatch-briefing","type":"speech","captionData":"data:text/vtt;charset=utf-8;base64,V0VCVlRUCgowMDowMDowMC4wMDAgLS0+IDAwOjAwOjA1LjkwMApHYWxsZXJ5IHRlYW0sIHRoZSBOb3J0aCBTdGFyIGlzIG1pc3NpbmcuCkl0IGd1aWRlcyB0aGUgc2xlaWdoIG9uIHRoZSBDaHJpc3RtYXMgRXZlIGZsaWdodC4KCjAwOjAwOjA1LjkwMCAtLT4gMDA6MDA6MDkuOTUwCkEgd2l0bmVzcyBoZWFyZCBhIGJhbmcuClRoZSBmcm9udCBzZWFsIGlzIHN0aWxsIGluIHBsYWNlLgoKMDA6MDA6MDkuOTUwIC0tPiAwMDowMDoxMy4yNTAKU3RhcnQgd2l0aCB0aGUgY3JhZGxlLAp0aGVuIGZvbGxvdyB0aGUgZXZpZGVuY2UuCgowMDowMDoxMy4yNTAgLS0+IDAwOjAwOjE4Ljg0NApGaW5kIG91dCBob3cgdGhlIGJlYWNvbiBsZWZ0LCB3aG8gbW92ZWQgaXQsCndoZXJlIGl0IHdlbnQgYW5kIHdoeSB0aGUgbGF1bmNoIHdhcyBoZWxkLgo="},"dispatch-retest":{"src":"audio/dispatch-retest.mp3","captions":"audio/dispatch-retest.vtt","exhibit":"dispatch-retest","type":"speech","captionData":"data:text/vtt;charset=utf-8;base64,V0VCVlRUCgowMDowMDowMC4wMDAgLS0+IDAwOjAwOjAzLjAwMApCZWFjb24gcmVjb3ZlcmVkLiBUaGUgZmxpZ2h0IHN0YXlzIG9uIGhvbGQuCgowMDowMDowMy4wMDAgLS0+IDAwOjAwOjA0LjQwMApSZXF1ZXN0IGxvZ2dlZC4KCjAwOjAwOjA0LjQwMCAtLT4gMDA6MDA6MDguNTIzCkRpc3BhdGNoIHdpbGwgcmV2aWV3IHRoZSByZXRlc3QKYmVmb3JlIGNsZWFyaW5nIHRoZSBDaHJpc3RtYXMgRXZlIGZsaWdodC4K"},"rehearsal-cracker":{"src":"audio/rehearsal-cracker.mp3","captions":"audio/rehearsal-cracker.vtt","exhibit":"rehearsal-recording","type":"evidence","stationTimeAtStart":"20:46:04","captionData":"data:text/vtt;charset=utf-8;base64,V0VCVlRUCgowMDowMDowMC4wMDAgLS0+IDAwOjAwOjAxLjk1MApbUGFwZXIgcnVzdGxlcyBhdCB0aGUgcmVoZWFyc2FsIHRhYmxlLl0KCjAwOjAwOjAxLjk1MCAtLT4gMDA6MDA6MDIuNDUwCltBIHNoYXJwIENocmlzdG1hcyBjcmFja2VyIHNuYXAgYXQgMjA6NDY6MDYuXQoKMDA6MDA6MDIuNDUwIC0tPiAwMDowMDowNC42MDAKW1RoZSBwYXBlciBjcm93biBhbmQgdG9ybiBlbmRzIHNldHRsZSBvbiB0aGUgdGFibGUuXQo="},"station-wind":{"src":"audio/station-wind.mp3","type":"ambient","loop":true,"description":"A low wind sound outside the station with a faint indoor mechanical hum."}},"portraits":{"mara":{"src":"avatars/mara.webp","alt":"Portrait of Mara, the flight engineer, in a pine-green and brown leather flight jacket with a brass maintenance badge in the warm-lit engineering workshop.","exhibits":["mara-initial-interview","mara-final-interview"]},"kit":{"src":"avatars/kit.webp","alt":"Portrait of Kit, the decorations lead, in a festive knit jumper, tartan scarf, and workshop apron with gold ribbon and twine in Carol Hall.","exhibits":["kit-initial-interview"]},"noor":{"src":"avatars/noor.webp","alt":"Portrait of Noor, the dispatch controller, in a pine-green blazer with a vintage brass radio headset by the Dispatch desk and aurora window.","exhibits":["dispatch-briefing","noor-initial-interview","dispatch-retest"]},"gallery-attendant":{"src":"avatars/gallery-attendant.webp","alt":"Portrait of the Gallery attendant in a dark green wool uniform with brass buttons, spectacles, and a holly pin inside the Beacon Gallery.","exhibits":["gallery-witness"]}},"activeYear":8},"exhibits":[{"id":"dispatch-briefing","title":"Dispatch call","room":"gallery","kind":"transcript","content":{"speaker":"Noor","time":"20:50:00","lines":["Gallery team, the North Star is missing. It guides the sleigh on the Christmas Eve flight.","A witness heard a bang. The front seal is still in place. Start with the cradle, then follow the evidence.","Find out how the beacon left, who moved it, where it went and why the launch was held."]}},{"id":"station-map","title":"Station floor plan","room":"dispatch","kind":"map","content":{"startRoom":"gallery","rooms":[{"id":"dispatch","label":"Dispatch"},{"id":"gallery","label":"Beacon Gallery"},{"id":"carol-hall","label":"Carol Hall"},{"id":"service-passage","label":"Service Passage"},{"id":"engineering","label":"Engineering Store"},{"id":"quarantine","label":"East quarantine alcove"}],"connections":[{"rooms":["dispatch","gallery"],"label":"Public corridor"},{"rooms":["dispatch","carol-hall"],"label":"Rehearsal doors"},{"rooms":["gallery","carol-hall"],"label":"Gallery side corridor"},{"rooms":["gallery","service-passage"],"label":"Maintenance corridor","detailExhibit":"maintenance-drawing"},{"rooms":["service-passage","engineering"],"label":"Staff walkway"},{"rooms":["engineering","quarantine"],"label":"Quarantine door"}],"accessibleDescription":"Dispatch connects to the Beacon Gallery and Carol Hall. The Gallery connects to Carol Hall and the Service Passage. The Service Passage leads to the Engineering Store and east quarantine alcove."}},{"id":"gallery-display-card","title":"North Star display card","room":"gallery","kind":"prop","content":{"inspection":"Lift the loose corner of the card beside the empty cradle.","front":"The North Star · sleigh guidance beacon","reverse":{"assetSerial":"NS-2412","massKg":6},"visualDescription":"A cream display card has one curled corner. The equipment label underneath reads NS-2412."}},{"id":"gallery-front-seal","title":"Gallery front seal","room":"gallery","kind":"photo","content":{"caption":"Front access panel, photographed at 20:50.","visualDescription":"The seal strip spans the front panel join in one unbroken piece. The panel and its handle are intact."}},{"id":"gallery-witness","title":"Gallery witness statement","room":"dispatch","kind":"interview","content":{"speaker":"Gallery attendant","lines":[{"prompt":"What did you hear?","response":"One sharp bang. I thought someone had forced the front panel."},{"prompt":"What did you see?","response":"A red glow across the gallery window during rehearsal. I couldn’t see the object it came from."}]}},{"id":"cracker-remains","title":"Paper crown and torn cracker","room":"carol-hall","kind":"prop","content":{"inspection":"Look beside the rehearsal table.","visualDescription":"A folded paper crown lies between two torn ends of a red-and-gold Christmas cracker.","reference":{"title":"Unopened Christmas cracker","caption":"Two people pull the ends. The cracker makes a sharp snap. Inside are a paper crown, a joke and a small gift."}}},{"id":"rehearsal-recording","title":"Carol Hall rehearsal recording","room":"carol-hall","kind":"recording","relatedExhibits":["cracker-remains","gallery-witness"],"content":{"recordingClock":"Station clock","frames":[{"time":"20:46:04","visual":"Two people at the rehearsal table each take one end of a Christmas cracker. The repaired white star is visible on the stage behind them.","audio":"Soft paper rustling."},{"time":"20:46:06","visual":"They pull. The tube splits and the folded crown drops onto the table.","audio":"One sharp snap."},{"time":"20:46:08","visual":"One person picks up the crown. The two torn ends stay on the table. The repaired stage star now reflects a red light.","audio":"The paper settles."}]}},{"id":"carol-programme","title":"Illustrated carol programme","room":"carol-hall","kind":"reference","content":{"heading":"The Twelve Days of Christmas","caption":"The stage crew use these pictures on the prop trolleys.","entries":[{"day":1,"gift":"A partridge in a pear tree","illustration":"A bird perched in a pear tree."},{"day":2,"gift":"Two turtle doves","illustration":"Two doves facing each other."},{"day":3,"gift":"Three French hens","illustration":"Three hens in a row."},{"day":4,"gift":"Four calling birds","illustration":"Four open-beaked birds."},{"day":5,"gift":"Five gold rings","illustration":"Five gold circles with dark outlines, in a row."},{"day":6,"gift":"Six geese a-laying","illustration":"Six geese beside nests."},{"day":7,"gift":"Seven swans a-swimming","illustration":"Seven swans on a pond."},{"day":8,"gift":"Eight maids a-milking","illustration":"Eight people beside milk pails."},{"day":9,"gift":"Nine ladies dancing","illustration":"Nine dancers."},{"day":10,"gift":"Ten lords a-leaping","illustration":"Ten figures mid-leap."},{"day":11,"gift":"Eleven pipers piping","illustration":"Eleven figures playing pipes."},{"day":12,"gift":"Twelve drummers drumming","illustration":"Twelve figures with drums."}]}},{"id":"stage-prop-repair","title":"Repaired stage star","room":"carol-hall","kind":"record","content":{"signedBy":"Kit","time":"20:42:00","entry":"Original stage star repaired and returned to the stage for rehearsal.","visualDescription":"A plain white star on a stand. A neat repair is visible on one point."}},{"id":"maintenance-drawing","title":"Beacon cradle maintenance drawing","room":"engineering","kind":"diagram","content":{"labels":[{"label":"Front access panel","detail":"Gallery side. Seal strip across the join."},{"label":"Rear service hatch","detail":"Staff access from the Service Passage."},{"label":"Cradle load sensor","detail":"The sensor records changes in the load on the cradle. Look up records by equipment serial number."}],"visualDescription":"A side view shows the sealed front panel and a separate rear hatch on the opposite side of the same cradle. The load sensor sits beneath the beacon position."}},{"id":"rear-hatch-access-log","title":"Rear hatch reader","room":"service-passage","kind":"record","relatedExhibits":["maintenance-drawing"],"content":{"clock":"Station clock","rows":[{"time":"20:46:10","reader":"Gallery rear service hatch","credential":"Mara · flight engineer","event":"Access granted. Hatch opened."}]}},{"id":"cradle-load-record","title":"Cradle load record","room":"dispatch","kind":"record","relatedExhibits":["gallery-display-card","maintenance-drawing"],"content":{"lookup":"Enter the asset serial from the Gallery display card.","assetSerial":"NS-2412","clock":"Station clock","rows":[{"time":"20:46:22","sensor":"Gallery cradle · independent load sensor","event":"Load removed."}]}},{"id":"corridor-camera","title":"Service Passage camera still","room":"service-passage","kind":"photo","content":{"time":"20:46:40","clock":"Station clock","caption":"Service Passage camera 2 · eastbound view","visualDescription":"Mara, in her flight-engineering jacket, is pushing a trolley towards Engineering. An opaque cover hangs over the side and conceals the load and the trolley stencil."}},{"id":"transfer-slip","title":"Slip under the trolley clipboard","room":"service-passage","kind":"prop","relatedExhibits":["carol-programme","ring-trolley"],"content":{"inspection":"Lift the top sheet on the clipboard in the trolley bay.","transcription":{"trolley":"Day Five","destination":"East quarantine alcove","receivingLocker":"See intake record"},"visualDescription":"A narrow slip lies under a stack of blank loading forms. The destination is printed at the foot of the slip."}},{"id":"ring-trolley","title":"Trolley bay inspection","room":"service-passage","kind":"prop","relatedExhibits":["carol-programme","transfer-slip","corridor-camera"],"content":{"inspection":"Use the programme to match the transfer slip to a trolley stencil. At that trolley, lift the side flap and read the equipment tag.","visualDescription":"A covered trolley with five outlined gold rings stencilled on its side. A small equipment plate sits below the stencil.","equipmentTag":"TR-05","lookup":"Use the equipment tag to open the trolley’s records at the passage terminal.","bookingCard":"Pool trolley shared by the rehearsal and Engineering crews. The pool card shows Engineering checked it out before removal."}},{"id":"broadcast-record","title":"Christmas broadcast schedule","room":"dispatch","kind":"record","content":{"rows":[{"time":"20:41:00","operator":"Noor","entry":"Christmas broadcast running two minutes late. Adjust opening announcement."}]}},{"id":"mara-initial-interview","title":"Mara’s first interview","room":"dispatch","kind":"interview","content":{"speaker":"Mara","lines":[{"prompt":"Why were you in the passage?","response":"I went there to fetch tools. The bench was due another check."},{"prompt":"Had you raised a fault?","response":"I’d filed a pre-flight report. A repeat test was still on the schedule."}]}},{"id":"kit-initial-interview","title":"Kit’s first interview","room":"dispatch","kind":"interview","content":{"speaker":"Kit","lines":[{"prompt":"Why did you ask to borrow the North Star?","response":"Our stage star was broken and rehearsal was about to start."},{"prompt":"What did you use for rehearsal?","response":"I repaired our own star in time. Check the props table and the rehearsal record."}]}},{"id":"noor-initial-interview","title":"Noor’s first interview","room":"dispatch","kind":"interview","content":{"speaker":"Noor","lines":[{"prompt":"What did you see in the Gallery?","response":"The indicator on the display was still lit. I took that to mean the beacon was there."},{"prompt":"Why did you change the schedule?","response":"The Christmas broadcast was running late. I moved the announcement and logged it."}]}},{"id":"recovered-beacon","title":"Unit in quarantine","room":"quarantine","kind":"prop","relatedExhibits":["gallery-display-card"],"availability":{"after":"location-inspected","value":"Q3"},"content":{"inspection":"Inspect the serial plate on the unit inside the locker you opened.","locationLabel":"Q3","visualDescription":"A brass guidance unit sits in the locker. The serial below was transcribed from its plate. The pre-flight tag is filed as a separate exhibit.","assetSerial":"NS-2412"}},{"id":"mara-safety-report","title":"Signed pre-flight safety tag","room":"quarantine","kind":"record","relatedExhibits":["recovered-beacon"],"availability":{"after":"exhibit-inspected","exhibitId":"recovered-beacon"},"content":{"author":"Mara · flight engineer","assetSerial":"NS-2412","finding":"Intermittent guidance fault during the pre-flight vibration test.","recommendation":"Repeat the test before departure.","dispatchResponse":"Repeat scheduled after the planned departure.","attachment":"Engineering test-bench record"}},{"id":"case-board","title":"Dispatch case board","room":"dispatch","kind":"case-board","content":{"instructions":"Pin the exhibits that support each claim. Explain what each one establishes and how it connects to the next.","claims":[{"id":"route","prompt":"How did the North Star leave the Gallery? Account for the reported bang."},{"id":"person","prompt":"Who moved the trolley? Use separate records to support your claim."},{"id":"recovery","prompt":"Where did the North Star go, and how did you confirm it was the same unit?"},{"id":"reason","prompt":"Why was the launch held? Explain what must be checked before relaunch."}],"submitLabel":"Submit verdict"}},{"id":"mara-final-interview","title":"Mara’s final interview","room":"dispatch","kind":"interview","relatedExhibits":["case-board","mara-safety-report"],"availability":{"after":"verdict-accepted"},"content":{"speaker":"Mara","lines":[{"prompt":"Did you move the beacon?","response":"Yes. I opened the rear hatch and used the ring trolley to take it to Q3."},{"prompt":"Why did you hold the launch?","response":"The guidance fault kept coming back under vibration. Dispatch had put the repeat test after departure. I couldn’t send the sleigh out on that result."},{"prompt":"What happens now?","response":"We repeat the check at the bench. If the results meet the safety criteria, Dispatch can clear the flight."}]}},{"id":"dispatch-retest","title":"Dispatch hold status","room":"dispatch","kind":"status","relatedExhibits":["mara-final-interview"],"availability":{"after":"verdict-accepted"},"content":{"status":"Beacon recovered · launch held pending retest","actionLabel":"Request Engineering retest","confirmation":"Request logged. Dispatch will review the retest before clearing the Christmas Eve flight."}},{"id":"y8-witness-photo","title":"Gallery window photograph","room":"dispatch","kind":"photo","relatedExhibits":["gallery-witness","y8-rudolph-cue","y8-pane-test"],"content":{"time":"20:46:07","clock":"Station clock","caption":"Gallery attendant’s incident photo. View through the thick angled inspection pane.","visualDescription":"A red patch is visible through the pane. The edge of the photo crosses the numbered strip on the camera rail at 27.2 cm. The object producing the patch is out of frame.","observation":{"cameraRailPositionCm":27.2,"readingToleranceCm":0.4},"pupilTask":"Work out whether the stage cue could reproduce what the witness saw."}},{"id":"y8-rudolph-cue","title":"Rudolph entrance cue","room":"carol-hall","kind":"record","relatedExhibits":["stage-prop-repair","y8-witness-photo"],"content":{"show":"Christmas Eve rehearsal","note":"The rehearsal archive shows a performer in a Rudolph costume. The lead reindeer was in the recovery pen.","rows":[{"time":"20:45:55","cue":"Stand by","lamp":"White lamp","filter":"Red filter fitted","prop":"Repaired white stage star"},{"time":"20:46:07","cue":"Rudolph enters","lamp":"On","filter":"Red","prop":"White stage star visible through the open wing"},{"time":"20:46:15","cue":"Exit to sleigh stand","lamp":"Off","filter":"Red","prop":"White stage star"}],"visualDescription":"A cue sheet with a reindeer sketch, the words 'Rudolph enters', and a signed lighting note: white lamp, red filter, white star.","pupilTask":"Explain how the white prop could produce a red patch at the time of the photograph."}},{"id":"y8-pane-test","title":"Inspection pane reconstruction","room":"gallery","kind":"diagram","relatedExhibits":["y8-witness-photo","y8-rudolph-cue"],"content":{"caption":"Cross-section through the Gallery pane. The camera rail sits on the Gallery side.","diagram":{"coordinateSystem":{"xLabel":"Across pane","yLabel":"Along pane","unit":"cm","xRange":[0,36],"yRange":[0,35]},"regions":[{"medium":"Carol Hall air","xStart":0,"xEnd":12},{"medium":"Glass","xStart":12,"xEnd":18},{"medium":"Gallery air","xStart":18,"xEnd":36}],"normalDirection":"Horizontal, perpendicular to both faces of the pane.","source":{"label":"Light from the stage star","point":[0,0]},"cameraRail":{"x":35,"observedYCm":27.2,"readingToleranceCm":0.4},"optionPaths":[{"id":"a","label":"Path A","points":[[0,0],[12,10.07],[18,18.64],[35,32.9]]},{"id":"b","label":"Path B","points":[[0,0],[12,10.07],[18,12.91],[35,27.18]]},{"id":"c","label":"Path C","points":[[0,0],[12,10.07],[18,15.1],[35,29.37]]}]},"accessibleDescription":"All three paths enter the first glass face at the same point. Inside the glass, A slopes more steeply, B slopes less steeply and C keeps the same slope. At the camera rail their readings are 32.9, 27.2 and 29.4 cm, respectively. The normal is horizontal.","pupilTask":"Select a path. Explain how it changes relative to the normal at each face and compare its final position with the photo."}},{"id":"y8-trolley-journey","title":"Day Five journey recorder","room":"service-passage","kind":"chart","relatedExhibits":["ring-trolley","corridor-camera","transfer-slip","y8-passage-distances"],"availability":{"after":"choice-confirmed","exhibitId":"ring-trolley","value":"TR-05"},"content":{"trolley":"TR-05","clock":"Station clock","startTime":"20:46:40","xAxis":{"label":"Time since the camera checkpoint","unit":"s"},"yAxis":{"label":"Distance along the passage from the camera","unit":"m"},"points":[{"elapsedSeconds":0,"distanceMetres":0},{"elapsedSeconds":4,"distanceMetres":1.8},{"elapsedSeconds":8,"distanceMetres":3.9},{"elapsedSeconds":12,"distanceMetres":6.1},{"elapsedSeconds":16,"distanceMetres":8.3},{"elapsedSeconds":20,"distanceMetres":10.3},{"elapsedSeconds":24,"distanceMetres":12},{"elapsedSeconds":28,"distanceMetres":12},{"elapsedSeconds":34,"distanceMetres":12}],"accessibleDescription":"A distance–time record starts at 0 metres, rises to 12 metres at 24 seconds and then stays level.","pupilTask":"Find the stop time and distance. Use the map to check the destination on the transfer slip."}},{"id":"y8-passage-distances","title":"Distances from passage camera 2","room":"engineering","kind":"map","relatedExhibits":["station-map","y8-trolley-journey","y8-alcove-loads"],"content":{"origin":"Service Passage camera 2","rows":[{"location":"Spare trolley bay","distanceMetres":4},{"location":"Engineering doorway","distanceMetres":8},{"location":"East quarantine alcove, shared intake point for Q2 and Q3","distanceMetres":12}],"visualDescription":"A measured route strip has camera 2 at zero and identifies the trolley bay, Engineering doorway and quarantine intake point."}},{"id":"y8-alcove-loads","title":"Quarantine locker load records","room":"quarantine","kind":"record","relatedExhibits":["gallery-display-card","y8-trolley-journey","y8-intake-label"],"content":{"clock":"Station clock","strengthNewtonPerKilogram":10,"scaleNote":"The scale was zeroed with the empty receiving tin in place. Each increase is the weight of the added load, including any packaging added with it.","note":"Intake search window: 20:47:00 to 20:48:00. The journey recorder records motion only.","rows":[{"time":"20:47:10","locker":"Q3","increaseNewtons":60},{"time":"20:47:40","locker":"Q2","increaseNewtons":60}],"pupilTask":"Calculate the beacon’s weight at the station. Use the load readings to narrow the search, then look for evidence about what was delivered."}},{"id":"y8-intake-label","title":"Q2 intake camera crop","room":"quarantine","kind":"photo","relatedExhibits":["y8-alcove-loads","y8-menu-register","y8-kitchen-docket"],"content":{"time":"20:47:40","clock":"Station clock","caption":"Q2. The wide image shows the same style of receiving tin used for Q3. This crop shows the visible part of the Q2 label.","visualDescription":"A folded nutrition label on a dark receiving tin. The product name and lot number are hidden. Fat, carbohydrate and fibre are visible.","label":{"basis":"per 100 g","unit":"g","fat":14,"carbohydrate":58,"fibre":3.2},"pupilTask":"Find a matching entry in the kitchen register. Use its lot number to look up the signed delivery docket."}},{"id":"y8-menu-register","title":"Christmas kitchen label register","room":"carol-hall","kind":"record","relatedExhibits":["y8-intake-label","y8-kitchen-docket"],"content":{"basis":"per 100 g","unit":"g","rows":[{"lot":"B-17","product":"Cranberry oat biscuits","fat":14,"carbohydrate":58,"fibre":6.1},{"lot":"M-08","product":"Mini mince pies","fat":14,"carbohydrate":58,"fibre":3.2},{"lot":"S-04","product":"Orange shortbread","fat":14,"carbohydrate":54,"fibre":3.2},{"lot":"C-11","product":"Spiced apple cake","fat":11,"carbohydrate":58,"fibre":3.2}],"pupilTask":"Match all three values on the camera label with a single row. Explain one thing the label tells you about the food."}},{"id":"y8-kitchen-docket","title":"Signed kitchen delivery docket","room":"carol-hall","kind":"record","relatedExhibits":["y8-menu-register","y8-intake-label","y8-alcove-loads","y8-kitchen-sample"],"availability":{"after":"choice-confirmed","exhibitId":"y8-intake-label","value":"M-08"},"content":{"clock":"Station clock","entry":{"time":"20:47:40","lot":"M-08","destination":"East quarantine alcove, Q2","delivery":"Sealed reserve tray","receivedBy":"Receiving steward","grossTrayMassKg":6},"note":"Gross tray mass includes the food and its sealed packaging. The locker scale was zeroed with the receiving tin empty. Keep the sealed tray in Q2 until the rehearsal break.","attachedSample":"The docket has a micrograph from a separate sample envelope. The temporary intake note reads 'harness-room tissue?' The kitchen preparation log places envelope K-08 beside the herb and garnish leaf trimmings. Use the reference slides to check what the tissue features support.","pupilTask":"Compare this record with the photo and the scale log before deciding which locker to investigate."}},{"id":"y8-kitchen-sample","title":"Micrograph from the docket envelope","room":"carol-hall","kind":"diagram","relatedExhibits":["y8-kitchen-docket","y8-reference-cells"],"availability":{"after":"exhibit-inspected","exhibitId":"y8-kitchen-docket"},"content":{"caption":"Docket sample K-08. A small strip of material was mounted in water and viewed under the microscope.","accessibleDescription":"A field of adjoining polygonal cells. Each cell has a thick, straight boundary and several small green ovals near its edges. At this magnification, the scale bar marks 25 micrometres.","schematic":{"canvas":[320,180],"scaleBar":{"start":[226,162],"end":[284,162],"label":"25 µm"},"walls":[[[23,37],[99,29],[106,88],[31,98]],[[99,29],[179,35],[176,93],[106,88]],[[179,35],[267,29],[263,100],[176,93]],[[31,98],[106,88],[108,147],[30,145]],[[106,88],[176,93],[180,150],[108,147]],[[176,93],[263,100],[253,148],[180,150]]],"greenOvalCentres":[[41,44],[86,46],[46,83],[126,43],[162,49],[156,77],[196,47],[246,47],[239,84],[45,109],[86,111],[81,131],[121,108],[155,114],[139,132],[193,107],[239,114],[222,139]],"greenOvalRadii":[4,2.5]},"pupilTask":"Use two visible features and a reference comparison to account for this disputed sample."}},{"id":"y8-reference-cells","title":"Engineering reference micrographs","room":"engineering","kind":"reference","relatedExhibits":["y8-kitchen-sample"],"content":{"cards":[{"id":"plant","label":"Leaf tissue reference","scaleBarLabel":"25 µm","visualDescription":"Several adjacent polygonal cells share straight boundaries. Each cell has a firm outer cell wall. Small chloroplasts appear as green ovals around the edge.","draw":{"layout":"adjoining polygons","outline":"thick straight wall","interior":"multiple small green ovals at the edges"}},{"id":"animal","label":"Animal epithelium reference","scaleBarLabel":"25 µm","visualDescription":"Flattened, irregular cells overlap. Each has a thin cell-membrane outline and a darker nucleus. Cell walls and chloroplasts are absent.","draw":{"layout":"irregular overlapping flattened cells","outline":"thin curved membrane","interior":"one darker oval nucleus per cell"}},{"id":"bacterial","label":"Rod-shaped bacterium reference","scaleBarLabel":"2 µm","visualDescription":"Numerous very small rounded rods. They are shown at a higher magnification than the tissue cards. The labelled reference explains that these bacterial cells have no membrane-bound nucleus.","draw":{"layout":"scattered rounded rods","outline":"wall around each rod","interior":"no separately outlined nucleus"}}],"pupilTask":"Use the scale bars as well as the structures. A larger picture can still represent a much smaller cell."}},{"id":"y8-reindeer-alert","title":"Dispatch breathing alert","room":"dispatch","kind":"record","relatedExhibits":["y8-warm-up-schedule","y8-recovery-record","y8-recovery-clearance","mara-safety-report"],"content":{"time":"20:44:20","clock":"Station clock","team":"Lead reindeer","event":"Fast breathing flagged after return to the pen. Await the routine recovery check.","marginNote":"Was this why Dispatch held departure?","pupilTask":"Find what happened just before the alert and check which warning was still open."}},{"id":"y8-warm-up-schedule","title":"Reindeer warm-up card","room":"carol-hall","kind":"record","relatedExhibits":["y8-reindeer-alert","y8-recovery-record"],"content":{"clock":"Station clock","source":"Printed cue sheet on the back of the sleigh rehearsal clipboard.","rows":[{"time":"20:42:00","action":"Quiet check before exercise"},{"time":"20:43:00","action":"Lead reindeer team begins a 75-second brisk warm-up"},{"time":"20:44:15","action":"Warm-up ends. Return to pen for recovery readings"},{"time":"20:48:00","action":"Routine post-warm-up check"}]}},{"id":"y8-recovery-record","title":"Reindeer recovery observations","room":"engineering","kind":"record","relatedExhibits":["y8-warm-up-schedule","y8-recovery-clearance"],"content":{"clock":"Station clock","individual":"Lead reindeer, same individual throughout","breathingUnit":"breaths per minute","heartRateUnit":"beats per minute","rows":[{"time":"20:42:00","breathingRate":19,"heartRate":66},{"time":"20:44:20","breathingRate":52,"heartRate":108},{"time":"20:46:00","breathingRate":32,"heartRate":88},{"time":"20:48:00","breathingRate":21,"heartRate":70}],"pupilTask":"Compare the readings with the schedule. Explain why the muscles needed increased blood flow during the activity."}},{"id":"y8-recovery-clearance","title":"Signed recovery check","room":"dispatch","kind":"record","relatedExhibits":["y8-reindeer-alert","y8-recovery-record","mara-safety-report"],"content":{"time":"20:48:05","clock":"Station clock","signedBy":"Reindeer lead","entry":"Routine recovery check complete. Readings have returned close to the pre-warm-up values. Reindeer alert cleared.","pupilTask":"Place the cleared alert and Mara’s equipment warning on the case board. Explain how the two records fit the launch hold."}},{"id":"y8-beacon-alignment-report","title":"Pre-flight alignment readings","room":"engineering","kind":"record","content":{"time":"20:40:00","clock":"Station clock","note":"Beam offset must stay within 2° of the target. All trials used the same lamp, power supply and vibration setting.","rows":[{"mount":"Secured reference position","repeat1":"0.8°","repeat2":"0.9°","repeat3":"0.9°"},{"mount":"Mount in the position it slipped to","repeat1":"5.9°","repeat2":"6.1°","repeat3":"6.0°"}],"pupilTask":"Compare the repeats with the tolerance. Decide which part of the launch check still needs a retest."},"relatedExhibits":["mara-safety-report","y8-recovery-clearance"]}],"transferTask":"After a different reindeer team completes a short practice run, breathing rate rises from 20 to 47 breaths per minute and pulse rises from 68 to 102 beats per minute. Four minutes later the readings are 21 and 70. Explain why the higher pulse helps the muscles during exercise. Give one reason these observations alone would be insufficient to decide whether the sleigh is ready to launch."};
const caseRules = (() => {
function createState() {
  return { discovered: [], solutions: [], choices: {}, locations: [], verdict: false };
}

const options = entries => entries.map(([value, label]) => ({ value, label }));

const puzzles = [
  {
    id: 'cracker-source',
    title: 'Reconstruct the reported bang',
    prompt: 'Which explanation fits the witness statement, the rehearsal and the condition of the Gallery seal?',
    requires: ['gallery-witness', 'cracker-remains', 'rehearsal-recording', 'gallery-front-seal'],
    options: options([
      ['front-panel', 'The front panel was forced open. The bang fixes the time of the break-in.'],
      ['cracker', 'The rehearsal cracker matches the bang. The intact seal gives us reason to examine another route.'],
      ['hatch-only', 'The bang proves the rear hatch opened at the instant the witness heard it.'],
    ]),
    hint: 'Compare the time and sound in the rehearsal record with the witness statement. Check what the seal can tell you.',
    success: 'The cracker accounts for the bang at 20:46:06. Check the rear hatch log against the cradle record.',
    feedback: 'Look at the rehearsal event before deciding whether a door caused the sound.',
  },
  {
    id: 'trolley-mark',
    title: 'Identify the trolley in the transfer slip',
    prompt: 'Use the Day Five note and the rehearsal programme. Which equipment record belongs to the marked trolley?',
    requires: ['transfer-slip', 'carol-programme', 'ring-trolley'],
    options: options([
      ['TR-04', 'TR-04 — four-bird mark'],
      ['TR-05', 'TR-05 — five-ring mark'],
      ['TR-06', 'TR-06 — six-bird mark'],
    ]),
    lookup: { exhibitId: 'ring-trolley', label: 'Equipment tag' },
    hint: 'The slip uses the day of the carol. Match that day to its gift, then compare the gift with the stencil and the plate.',
    success: 'Day Five identifies the five gold rings. The TR-05 journey record is now available at the passage terminal.',
    feedback: 'Match the gift on the programme to the stencil before selecting an equipment tag.',
  },
  {
    id: 'window-sighting',
    title: 'Recreate the red sighting',
    prompt: 'The repaired stage prop is white. Which reconstruction explains the red patch and its recorded position?',
    requires: ['y8-witness-photo', 'y8-rudolph-cue', 'y8-pane-test'],
    options: options([
      ['path-a', 'Path A. The white prop reflects red light. The ray bends away from the normal on entering the glass.'],
      ['path-b', 'Path B. Red light reaches the white prop, which reflects it. The ray bends towards the normal on entry and away on exit.'],
      ['path-c', 'Path C. The white prop is creating red light and the glass does not change the ray’s path.'],
    ]),
    hint: 'Use the lighting cue to establish the colour reaching the prop. Compare every path with the normal and the target rail reading.',
    success: 'Path B fits the lighting and reaches the photographed patch near 27.2 cm. The witness’s colour observation can be explained by the stage effect.',
    feedback: 'Check both the colour in the lighting cue and how the ray direction changes at each surface.',
  },
  {
    id: 'trolley-stop',
    title: 'Trace the load to quarantine',
    prompt: 'Where did the recorded trolley stop, and what do the two locker readings establish?',
    requires: ['y8-trolley-journey', 'y8-passage-distances', 'gallery-display-card', 'y8-alcove-loads'],
    options: options([
      ['engineering', 'It stopped at the Engineering doorway, 8 m from the camera. The beacon weighs 6 N.'],
      ['one-locker', 'It stopped at the east alcove, 12 m from the camera. A 60 N reading identifies one locker by itself.'],
      ['east-both', 'It stopped at the east alcove, 12 m from the camera. Both locker loads fit the beacon’s 60 N weight.'],
    ]),
    hint: 'Locate the start of the horizontal part of the graph. Then calculate weight using mass × gravitational field strength and check both rows.',
    success: 'The graph levels off at 12 m, 24 seconds after the camera checkpoint. Both 60 N readings fit. Check the visible label from the other intake.',
    feedback: 'Read the position where distance stops changing, then compare both independent load records.',
  },
  {
    id: 'kitchen-lot',
    title: 'Match the partial nutrition label',
    prompt: 'Match all three values on the Q2 camera crop to one entry in the Christmas kitchen register.',
    requires: ['y8-intake-label', 'y8-menu-register'],
    options: options([
      ['B-17', 'B-17 — cranberry oat biscuits'],
      ['M-08', 'M-08 — mini mince pies'],
      ['S-04', 'S-04 — orange shortbread'],
      ['C-11', 'C-11 — spiced apple cake'],
    ]),
    lookup: { exhibitId: 'y8-intake-label', label: 'Matching lot' },
    hint: 'The label and register both give values per 100 g. A match has to agree on fat, carbohydrate and fibre.',
    success: 'All three values identify lot M-08. Check its signed delivery docket in Carol Hall to establish where it went.',
    feedback: 'That lot does not match the label. Compare the fat, carbohydrate and fibre values.',
  },
  {
    id: 'reindeer-alert',
    title: 'Separate the two flight alerts',
    prompt: 'What explains the reindeer readings, and which evidence supports keeping the launch on hold?',
    requires: ['y8-reindeer-alert', 'y8-warm-up-schedule', 'y8-recovery-record', 'y8-recovery-clearance', 'mara-safety-report', 'y8-beacon-alignment-report'],
    options: options([
      ['exercise-hold', 'Faster breathing as exercise ends shows that the reindeer problem continued. The beacon report does not establish a reason to hold.'],
      ['breathing-only', 'Breathing itself releases more energy, so the readings show that the different equipment report can be cleared.'],
      ['recovery-equipment', 'Exercise increases demand for respiration. More blood delivers oxygen and glucose and carries carbon dioxide away. The signed recovery check and the beacon fault are separate.'],
    ]),
    hint: 'Put the warm-up, measurements and signed clearance in order. Look separately at the author and finding on the equipment tag.',
    success: 'The pattern fits exercise and recovery. The signed recovery check clears the earlier alert. The repeat beam offsets exceed the alignment limit when the mount has slipped. Mara’s equipment warning supports the hold pending a retest.',
    feedback: 'Use the signed check to establish the outcome of the reindeer alert. Then compare the beam offsets with the limit in Engineering.',
  },
  {
    id: 'sample-comparison',
    title: 'Check the disputed micrograph',
    prompt: 'What can the unknown sample’s visible structures and scale support?',
    requires: ['y8-kitchen-sample', 'y8-reference-cells', 'y8-kitchen-docket'],
    options: options([
      ['animal', 'It is animal tissue because the cells have clear boundaries.'],
      ['plant', 'Cell walls and chloroplasts support plant tissue. The docket supplies the sample’s recorded origin.'],
      ['bacteria', 'It must be bacterial because any cell with a wall is a bacterium.'],
    ]),
    optional: true,
    hint: 'Compare the straight boundaries and the green ovals with all three references. Check the scale bars too.',
    success: 'The sample supports a plant origin. The micrograph alone cannot identify a particular food or locate its locker.',
    feedback: 'One visible structure on its own can fit more than one kind of cell. Consider both structures and the scale.',
  },
];

const requiredPuzzles = puzzles.filter(puzzle => !puzzle.optional).map(puzzle => puzzle.id);

const puzzleAnswers = {
  'cracker-source': 'cracker',
  'trolley-mark': 'TR-05',
  'window-sighting': 'path-b',
  'trolley-stop': 'east-both',
  'kitchen-lot': 'M-08',
  'reindeer-alert': 'recovery-equipment',
  'sample-comparison': 'plant',
};

function available(exhibit, state) {
  const rule = exhibit.availability;
  if (!rule) return true;

  switch (rule.after) {
    case 'choice-confirmed':
      return state.choices[rule.exhibitId] === rule.value;
    case 'exhibit-inspected':
      return state.discovered.includes(rule.exhibitId);
    case 'location-inspected':
      return state.locations.includes(rule.value);
    case 'verdict-accepted':
      return state.verdict === true;
    default:
      return false;
  }
}

function normalizeTag(value) {
  return String(value).replace(/[\s-]/g, '').toUpperCase();
}

function solvePuzzle(state, id, value) {
  const puzzle = puzzles.find(candidate => candidate.id === id);
  if (!puzzle) return { ok: false, message: 'This deduction is unavailable.' };
  if (!puzzle.requires.every(exhibitId => state.discovered.includes(exhibitId))) {
    return { ok: false, message: 'Read the linked exhibits before choosing a conclusion.' };
  }

  const answer = puzzle.lookup ? normalizeTag(value) : value;
  if ((puzzle.lookup ? normalizeTag(puzzleAnswers[id]) : puzzleAnswers[id]) !== answer) {
    return { ok: false, message: puzzle.feedback };
  }

  if (!state.solutions.includes(id)) state.solutions.push(id);
  if (puzzle.lookup) state.choices[puzzle.lookup.exhibitId] = puzzleAnswers[id];
  return { ok: true, message: puzzle.success };
}

const verdictQuestions = [
  {
    id: 'route',
    label: 'How did the beacon leave the Gallery?',
    options: options([
      ['forced-front', 'The front seal was broken when the witness heard the bang.'],
      ['rear-hatch', 'The rehearsal accounts for the bang. The rear hatch opened before the cradle recorded removal.'],
      ['window', 'The red patch in the photo proves the beacon left through the window.'],
    ]),
  },
  {
    id: 'person',
    label: 'Who moved the trolley, and what connects them to the removal?',
    options: options([
      ['kit', 'Kit moved it. Asking to borrow the beacon establishes that Kit took it.'],
      ['noor', 'Noor moved it. The broadcast schedule shows that Noor changed the launch time.'],
      ['mara', 'Mara moved it. Her credential opened the hatch, and the camera independently shows her with the covered trolley after the cradle registered removal.'],
    ]),
  },
  {
    id: 'recovery',
    label: 'Where was the North Star, and how can you confirm it?',
    options: options([
      ['q2', 'Q2. A 60 N reading proves the load in that locker was the beacon.'],
      ['q3-serial', 'Q3. The nutrition label and docket explain the Q2 intake. The recovered unit’s serial matches the Gallery card.'],
      ['either', 'Either locker. The nutrition label identifies the same thing as the Gallery serial.'],
    ]),
  },
  {
    id: 'reason',
    label: 'Why was the launch held, and what should happen next?',
    options: options([
      ['equipment', 'She was concerned about the reported guidance fault. Review an Engineering retest before dispatching the sleigh.'],
      ['breathing', 'She thought the reindeer were still in danger. Wait for a second warm-up.'],
      ['broadcast', 'She wanted a longer Christmas broadcast. Resume as soon as the recording ends.'],
    ]),
  },
];

const verdictRequirements = {
  route: ['gallery-front-seal', 'rehearsal-recording', 'maintenance-drawing', 'rear-hatch-access-log', 'cradle-load-record'],
  person: ['rear-hatch-access-log', 'cradle-load-record', 'corridor-camera', 'mara-initial-interview', 'ring-trolley'],
  recovery: ['transfer-slip', 'gallery-display-card', 'y8-kitchen-docket', 'recovered-beacon'],
  reason: ['mara-safety-report', 'y8-recovery-clearance'],
};

const verdictAnswers = { route: 'rear-hatch', person: 'mara', recovery: 'q3-serial', reason: 'equipment' };

function submitVerdict(state, answers) {
  if (!requiredPuzzles.every(id => state.solutions.includes(id))) {
    return { ok: false, message: 'Resolve the outstanding deductions before submitting the case.' };
  }
  for (const question of verdictQuestions) {
    if (!verdictRequirements[question.id].every(id => state.discovered.includes(id))) {
      const missing = verdictRequirements[question.id].filter(id => !state.discovered.includes(id));
      return { ok: false, message: 'Your case needs one or more unread exhibits. Check the evidence for this claim.', claim: question.id, missing };
    }
    if (answers[question.id] !== verdictAnswers[question.id]) {
      return { ok: false, message: 'The available evidence does not support this claim. Compare the records and try again.', claim: question.id };
    }
  }
  state.verdict = true;
  return { ok: true, message: 'Case accepted. Mara’s final interview is now available at Dispatch.' };
}

return { createState, puzzles, available, solvePuzzle, submitVerdict, verdictQuestions, verdictRequirements, normalizeTag };
})();
const { renderExhibit } = (() => {
const labels = {
  assetSerial: 'Asset serial',
  equipmentTag: 'Equipment tag',
  massKg: 'Mass (kg)',
  netContentsKg: 'Contents (kg)',
  locationLabel: 'Locker',
  increaseNewtons: 'Increase (N)',
  distanceMetres: 'Distance (m)',
  elapsedSeconds: 'Elapsed time (s)',
  cameraRailPositionCm: 'Camera rail reading (cm)',
  readingToleranceCm: 'Reading tolerance (cm)',
  breathingRate: 'Breathing (breaths/min)',
  heartRate: 'Heart rate (beats/min)',
  receivedBy: 'Received by',
  signedBy: 'Signed by',
  receivingLocker: 'Receiving locker',
  dispatchResponse: 'Dispatch response',
  strengthNewtonPerKilogram: 'Gravitational field strength (N/kg)',
  startTime: 'Recording start',
};

function fieldLabel(key) {
  if (labels[key]) return labels[key];
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function block(content, title, className = '') {
  const section = element('section', ['exhibit-section', className].filter(Boolean).join(' '));
  if (title) section.append(element('h3', '', title));
  section.append(content);
  return section;
}

function fieldList(record, keys = Object.keys(record)) {
  const list = element('dl', 'exhibit-field');
  for (const key of keys) {
    const value = record[key];
    if (value === undefined || value === null || typeof value === 'object') continue;
    list.append(element('dt', '', fieldLabel(key)), element('dd', '', value));
  }
  return list;
}

function dataTable(rows, columns, title, format = (_, value) => value) {
  const region = element('div', 'exhibit-table');
  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', title);
  const table = element('table', 'exhibit-data-table');
  table.append(element('caption', '', title));
  const head = table.createTHead().insertRow();
  for (const [key, label] of columns) {
    const header = element('th', '', label || fieldLabel(key));
    header.scope = 'col';
    head.append(header);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    for (const [key] of columns) line.append(element('td', '', format(key, row[key]) ?? ''));
  }
  region.append(table);
  return region;
}

function renderImage(image, caption) {
  const figure = element('figure', 'exhibit-media');
  const picture = element('img', 'exhibit-image');
  picture.src = image.src;
  picture.alt = image.alt ?? '';
  picture.decoding = 'async';
  figure.append(picture);
  if (caption) figure.append(element('figcaption', 'exhibit-caption', caption));
  return figure;
}

function renderAudio(audio) {
  const section = element('div', 'exhibit-media exhibit-audio');
  const player = element('audio');
  player.controls = true;
  player.preload = 'metadata';
  player.src = audio.src;
  player.setAttribute('aria-label', audio.description || 'Exhibit recording');
  if (audio.captions) {
    const track = element('track');
    track.kind = 'captions';
    track.srclang = 'en';
    track.label = 'English captions';
    track.src = audio.captions;
    track.default = true;
    player.append(track);
  }
  section.append(player);
  if (audio.description) section.append(element('p', 'exhibit-caption', audio.description));
  return section;
}

function renderInterview(content, portrait) {
  const interview = element('div', 'exhibit-section');
  const speaker = element('div', 'exhibit-speaker');
  if (portrait) {
    const image = element('img', 'exhibit-portrait');
    image.src = portrait.src;
    image.alt = portrait.alt ?? '';
    image.width = 56;
    image.height = 56;
    speaker.append(image);
  }
  const heading = element('h3', '', content.speaker);
  if (content.time) heading.append(' ', element('time', 'exhibit-time', content.time));
  speaker.append(heading);
  interview.append(speaker);
  for (const line of content.lines) {
    if (typeof line === 'string') {
      interview.append(element('p', 'exhibit-quote', line));
      continue;
    }
    const exchange = element('div', 'exhibit-exchange');
    exchange.append(element('p', 'exhibit-question', line.prompt),
      element('blockquote', 'exhibit-quote', line.response));
    interview.append(exchange);
  }
  return interview;
}

function renderPane(diagram) {
  const section = element('div', 'exhibit-section');
  section.append(element('p', 'exhibit-note', diagram.normalDirection));
  const rows = diagram.optionPaths.map(({label, points}) => ({
    path: label,
    entry: points[1][1],
    exit: points[2][1],
    rail: points[3][1].toFixed(1),
  }));
  section.append(dataTable(rows, [
    ['path', 'Path'], ['entry', 'Entry (cm)'], ['exit', 'Exit (cm)'], ['rail', 'Camera rail (cm)'],
  ], 'Position along the pane and camera rail'));
  return section;
}

function renderMap(content) {
  const names = new Map(content.rooms.map(room => [room.id, room.label]));
  const routes = content.connections.map(connection => ({
    passage: connection.label,
    connects: connection.rooms.map(room => names.get(room) || room).join(' ↔ '),
  }));
  return dataTable(routes, [['passage', 'Passage'], ['connects', 'Connects']], 'Station routes');
}

const supportingText = [
  'inspection', 'front', 'heading', 'visualDescription', 'accessibleDescription',
  'lookup', 'source', 'bookingCard', 'scaleNote', 'note', 'marginNote', 'dispatchNote', 'attachedSample',
];

function renderSupportingText(content) {
  const fragment = document.createDocumentFragment();
  for (const key of supportingText) {
    if (typeof content[key] === 'string') fragment.append(element('p', 'exhibit-note', content[key]));
  }
  return fragment;
}

const facts = [
  'time', 'clock', 'recordingClock', 'startTime', 'origin', 'show', 'assetSerial', 'equipmentTag',
  'signedBy', 'locationLabel', 'strengthNewtonPerKilogram', 'individual', 'team', 'event',
  'author', 'finding', 'recommendation', 'dispatchResponse', 'attachment', 'status',
];

function renderTables(content) {
  const fragment = document.createDocumentFragment();
  if (content.frames?.length) {
    fragment.append(dataTable(content.frames, [
      ['time', 'Station time'], ['visual', 'Visible in the recording'], ['audio', 'Sound'],
    ], 'Recording transcript'));
  }
  if (content.entries?.length) {
    fragment.append(dataTable(content.entries, [
      ['day', 'Day'], ['gift', 'Gift'], ['illustration', 'Programme illustration'],
    ], 'The rehearsal programme'));
  }
  if (content.rows?.length) {
    const nutrition = content.basis && content.unit;
    const columns = Object.keys(content.rows[0]).map(key => [
      key,
      nutrition && ['fat', 'carbohydrate', 'fibre'].includes(key)
        ? fieldLabel(key) + ' (' + content.unit + ')'
        : fieldLabel(key),
    ]);
    const format = (key, value) => nutrition && typeof value === 'number' ? value.toFixed(1) : value;
    fragment.append(dataTable(content.rows, columns, nutrition ? 'Nutrition ' + content.basis : 'Record entries', format));
  }
  if (content.points?.length) {
    fragment.append(dataTable(content.points, [
      ['elapsedSeconds', 'Time since camera checkpoint (s)'], ['distanceMetres', 'Distance from camera (m)'],
    ], 'Journey readings'));
  }
  return fragment;
}

function appendSupplementalLists(fragment, content) {
  if (content.labels?.length) {
    const list = element('dl', 'exhibit-field');
    for (const {label, detail} of content.labels) {
      list.append(element('dt', '', label), element('dd', '', detail));
    }
    fragment.append(block(list, 'Drawing labels'));
  }
  for (const {label, scaleBarLabel, visualDescription} of content.cards ?? []) {
    const copy = element('div');
    copy.append(element('p', '', visualDescription), element('p', 'exhibit-caption', 'Scale bar ' + scaleBarLabel));
    fragment.append(block(copy, label));
  }
  if (content.rooms && content.connections) fragment.append(renderMap(content));
  if (content.diagram?.optionPaths) fragment.append(renderPane(content.diagram));
  if (content.reference) fragment.append(block(element('p', '', content.reference.caption), content.reference.title));
}

function renderExhibit(exhibit, media = {}, portrait) {
  const fragment = document.createDocumentFragment();
  const content = exhibit.content && typeof exhibit.content === 'object' ? exhibit.content : null;
  if (media.image) fragment.append(renderImage(media.image, content?.caption));
  if (media.audio) fragment.append(renderAudio(media.audio));
  if (!content) {
    if (typeof exhibit.content === 'string') fragment.append(element('p', 'exhibit-note', exhibit.content));
    return fragment;
  }
  if (!media.image && content.caption) fragment.append(element('p', 'exhibit-caption', content.caption));
  if (content.speaker && content.lines?.length) fragment.append(renderInterview(content, portrait));
  const identified = fieldList(content, content.speaker ? facts.filter(key => key !== 'time') : facts);
  if (identified.childNodes.length) fragment.append(identified);
  fragment.append(renderSupportingText(content));
  for (const [key, title] of [
    ['reverse', 'Under the display card'],
    ['transcription', 'Slip transcription'],
    ['observation', 'Observation'],
  ]) {
    if (content[key]) fragment.append(block(fieldList(content[key]), title));
  }
  if (content.label?.basis) {
    fragment.append(dataTable([content.label], [
      ['fat', 'Fat (g)'], ['carbohydrate', 'Carbohydrate (g)'], ['fibre', 'Fibre (g)'],
    ], 'Label ' + content.label.basis, (_, value) => value.toFixed(1)));
  }
  if (typeof content.entry === 'string') fragment.append(element('p', 'exhibit-note', content.entry));
  else if (content.entry) fragment.append(block(fieldList(content.entry), 'Signed docket'));
  fragment.append(renderTables(content));
  appendSupplementalLists(fragment, content);
  if (content.instructions) fragment.append(element('p', 'exhibit-note', content.instructions));
  if (content.claims?.length) {
    const list = element('ul', 'exhibit-claims');
    for (const claim of content.claims) list.append(element('li', '', claim.prompt));
    fragment.append(list);
  }
  if (content.confirmation) fragment.append(element('p', 'exhibit-note', content.confirmation));
  if (content.pupilTask) fragment.append(element('p', 'exhibit-task', content.pupilTask));
  return fragment;
}

return { renderExhibit };
})();
const roomEffects = (() => {
/**
 * North Star Atmosphere — Zero-dependency 60fps HTML5 Canvas ambient room engine
 * for "The Missing North Star" Christmas Eve detective escape room.
 *
 * - All room effect coordinates are normalized (0..1) fractions of the 16:9 plate.
 * - Strictly honours `prefers-reduced-motion: reduce` and runtime `setReducedMotion(bool)`.
 * - Pauses `requestAnimationFrame` when `document.hidden` is true or reduced motion is active,
 *   rendering a single crisp static atmospheric frame in reduced-motion mode.
 * - Exposes ES module exports and a `window.NorthStarAtmosphere` global fallback.
 */

const ROOM_IDS = Object.freeze([
  'gallery',
  'dispatch',
  'carol-hall',
  'service-passage',
  'engineering',
  'quarantine',
]);

const DEFAULT_PULSE_COLOR = '#d6a856';

/** Deterministic PRNG (Mulberry32) so static reduced-motion frames look curated every time. */
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Parse hex (#rgb, #rrggbb) or rgb(r,g,b) into { r, g, b } for radial gradient alpha blending. */
function parseColorToRgb(color) {
  if (typeof color !== 'string') return { r: 214, g: 168, b: 86 };
  const c = color.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }
  const rgbMatch = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(c);
  if (rgbMatch) {
    return {
      r: Math.min(255, Number(rgbMatch[1])),
      g: Math.min(255, Number(rgbMatch[2])),
      b: Math.min(255, Number(rgbMatch[3])),
    };
  }
  return { r: 214, g: 168, b: 86 };
}

function rgba(r, g, b, a) {
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(4)})`;
}

/** Soft radial glow helper using normalized coordinates and normalized radius (fraction of width). */
function drawGlow(ctx, w, h, nx, ny, nRadius, r, g, b, alpha, aspectY = 1) {
  if (alpha <= 0.001) return;
  const cx = nx * w;
  const cy = ny * h;
  const rad = Math.max(1, nRadius * w);

  ctx.save();
  if (aspectY !== 1) {
    ctx.translate(cx, cy);
    ctx.scale(1, aspectY);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
    grad.addColorStop(0, rgba(r, g, b, alpha));
    grad.addColorStop(0.38, rgba(r, g, b, alpha * 0.45));
    grad.addColorStop(1, rgba(r, g, b, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, rgba(r, g, b, alpha));
    grad.addColorStop(0.38, rgba(r, g, b, alpha * 0.45));
    grad.addColorStop(1, rgba(r, g, b, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Crisp indicator LED with bright core + soft surrounding halo. */
function drawLed(ctx, w, h, nx, ny, r, g, b, brightness, haloRadius = 0.018) {
  const cx = nx * w;
  const cy = ny * h;
  const coreRad = Math.max(1.6, w * 0.0022);

  // Outer ambient halo
  drawGlow(ctx, w, h, nx, ny, haloRadius, r, g, b, brightness * 0.55);

  // Inner bright diode core
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, coreRad, 0, Math.PI * 2);
  ctx.fillStyle = rgba(
    Math.min(255, r + 80),
    Math.min(255, g + 80),
    Math.min(255, b + 80),
    0.25 + brightness * 0.75
  );
  ctx.fill();
  ctx.restore();
}

/** Create a pool of snow particles confined to a normalized box. */
function createSnowPool(rng, box, count, opts = {}) {
  const {
    vxMin = -0.006,
    vxMax = 0.006,
    vyMin = 0.022,
    vyMax = 0.055,
    sizeMin = 0.0012,
    sizeMax = 0.0032,
    alphaMin = 0.35,
    alphaMax = 0.85,
  } = opts;
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: box.x0 + rng() * (box.x1 - box.x0),
      y: box.y0 + rng() * (box.y1 - box.y0),
      vx: vxMin + rng() * (vxMax - vxMin),
      vy: vyMin + rng() * (vyMax - vyMin),
      size: sizeMin + rng() * (sizeMax - sizeMin),
      alpha: alphaMin + rng() * (alphaMax - alphaMin),
      phase: rng() * Math.PI * 2,
      swayAmp: 0.003 + rng() * 0.008,
      swayFreq: 0.6 + rng() * 1.1,
    });
  }
  return particles;
}

function updateAndDrawSnow(ctx, w, h, particles, box, dt, t, intensity, clipPathFn, opts = {}) {
  const { streak = false, tint = [232, 244, 255] } = opts;
  ctx.save();
  if (clipPathFn) {
    clipPathFn(ctx, w, h);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(box.x0 * w, box.y0 * h, (box.x1 - box.x0) * w, (box.y1 - box.y0) * h);
    ctx.clip();
  }

  const bw = box.x1 - box.x0;
  const bh = box.y1 - box.y0;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (dt > 0) {
      p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt;

      if (p.y > box.y1 + 0.01) {
        p.y = box.y0 - 0.005;
        p.x = box.x0 + ((p.x - box.x0 + bw * 2) % bw);
      }
      if (p.x < box.x0 - 0.015) p.x = box.x1 + 0.005;
      if (p.x > box.x1 + 0.015) p.x = box.x0 - 0.005;
    }

    const px = p.x * w;
    const py = p.y * h;
    const rad = Math.max(0.85, p.size * w);
    const a = p.alpha * intensity;

    if (streak) {
      ctx.strokeStyle = rgba(tint[0], tint[1], tint[2], a * 0.85);
      ctx.lineWidth = Math.max(0.9, rad * 0.75);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - p.vx * w * 0.06, py - p.vy * h * 0.06);
      ctx.stroke();
    } else {
      ctx.fillStyle = rgba(tint[0], tint[1], tint[2], a);
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/** Shimmering emerald-teal aurora borealis curtains clipped to a window region. */
function drawAurora(ctx, w, h, box, t, intensity, clipPathFn) {
  ctx.save();
  if (clipPathFn) {
    clipPathFn(ctx, w, h);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(box.x0 * w, box.y0 * h, (box.x1 - box.x0) * w, (box.y1 - box.y0) * h);
    ctx.clip();
  }

  const x0 = box.x0 * w;
  const y0 = box.y0 * h;
  const bw = (box.x1 - box.x0) * w;
  const bh = (box.y1 - box.y0) * h;

  const ribbons = [
    { color: [48, 224, 158], yBase: 0.38, amp: 0.14, freq: 2.1, speed: 0.32, height: 0.52, alpha: 0.22 },
    { color: [45, 212, 191], yBase: 0.52, amp: 0.12, freq: 2.8, speed: -0.24, height: 0.45, alpha: 0.18 },
    { color: [110, 168, 254], yBase: 0.25, amp: 0.1, freq: 1.7, speed: 0.18, height: 0.38, alpha: 0.12 },
  ];

  const steps = 24;
  for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
    const rb = ribbons[rIdx];
    const [cr, cg, cb] = rb.color;
    const bandH = bh * rb.height;

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + u * bw;
      const wave =
        Math.sin(u * Math.PI * rb.freq + t * rb.speed + rIdx * 1.7) * bh * rb.amp +
        Math.sin(u * Math.PI * (rb.freq * 1.9) - t * rb.speed * 0.7) * bh * (rb.amp * 0.4);
      const y = y0 + bh * rb.yBase + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const x = x0 + u * bw;
      const wave =
        Math.sin(u * Math.PI * rb.freq + t * rb.speed + rIdx * 1.7) * bh * rb.amp +
        Math.sin(u * Math.PI * (rb.freq * 1.9) - t * rb.speed * 0.7) * bh * (rb.amp * 0.4);
      const y = y0 + bh * rb.yBase + wave - bandH;
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(x0, y0, x0, y0 + bh);
    const pulse = 0.8 + 0.2 * Math.sin(t * 0.55 + rIdx * 2.1);
    const a = rb.alpha * pulse * intensity;
    grad.addColorStop(0, rgba(cr, cg, cb, 0));
    grad.addColorStop(0.45, rgba(cr, cg, cb, a));
    grad.addColorStop(0.85, rgba(cr, cg, cb, a * 0.35));
    grad.addColorStop(1, rgba(cr, cg, cb, 0));

    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.restore();
}

/* ============================================================================
 * ROOM DEFINITIONS
 * Each room factory returns { render(ctx, w, h, dt, t, intensity) }
 * ============================================================================ */

function createGalleryRoom() {
  const rng = createRng(hashString('gallery'));
  // Calibrated to gallery-v2.webp
  const windowBox = { x0: 0.83, x1: 1.0, y0: 0.14, y1: 0.64 };
  const snow = createSnowPool(rng, windowBox, 38, {
    vxMin: -0.008,
    vxMax: 0.003,
    vyMin: 0.025,
    vyMax: 0.055,
    sizeMin: 0.0011,
    sizeMax: 0.0026,
    alphaMin: 0.32,
    alphaMax: 0.78,
  });

  const domeBox = { x0: 0.33, x1: 0.67, y0: 0.26, y1: 0.62 };
  const motes = [];
  for (let i = 0; i < 30; i++) {
    motes.push({
      x: domeBox.x0 + 0.02 + rng() * (domeBox.x1 - domeBox.x0 - 0.04),
      y: domeBox.y0 + 0.02 + rng() * (domeBox.y1 - domeBox.y0 - 0.04),
      vx: (rng() - 0.5) * 0.0045,
      vy: -0.004 - rng() * 0.007,
      size: 0.0009 + rng() * 0.0017,
      phase: rng() * Math.PI * 2,
      speed: 0.8 + rng() * 1.4,
      warm: rng() > 0.3,
    });
  }

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Drifting snow clipped to right frosted outdoor window (0.83-1.0, 0.14-0.64)
      updateAndDrawSnow(ctx, w, h, snow, windowBox, dt, t, intensity * 0.9);

      // Subtle cool winter-dusk frost wash inside right window
      ctx.save();
      ctx.beginPath();
      ctx.rect(windowBox.x0 * w, windowBox.y0 * h, (windowBox.x1 - windowBox.x0) * w, (windowBox.y1 - windowBox.y0) * h);
      ctx.clip();
      drawGlow(ctx, w, h, 0.92, 0.34, 0.16, 175, 215, 255, 0.11 * intensity, 1.4);
      ctx.restore();

      // 2. Warm breathing tungsten halos on hanging brass lamps, table lantern & cabinet light
      const lamp1 = 0.88 + 0.12 * Math.sin(t * 1.15);
      const lamp2 = 0.88 + 0.12 * Math.sin(t * 1.05 + 1.9);
      const tableLamp = 0.89 + 0.11 * Math.sin(t * 1.45 + 0.4);
      const domeGlow = 0.86 + 0.14 * Math.sin(t * 0.85 + 0.7);
      const indicatorPulse = 0.78 + 0.22 * Math.sin(t * 2.2);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      // Hanging brass lamps (0.26, 0.15) & (0.74, 0.15)
      drawGlow(ctx, w, h, 0.26, 0.15, 0.14, 255, 204, 118, 0.35 * lamp1 * intensity);
      drawGlow(ctx, w, h, 0.26, 0.15, 0.052, 255, 236, 185, 0.3 * lamp1 * intensity);

      drawGlow(ctx, w, h, 0.74, 0.15, 0.14, 255, 204, 118, 0.35 * lamp2 * intensity);
      drawGlow(ctx, w, h, 0.74, 0.15, 0.052, 255, 236, 185, 0.3 * lamp2 * intensity);

      // Side-table brass lantern (0.28, 0.53)
      drawGlow(ctx, w, h, 0.28, 0.53, 0.085, 255, 198, 112, 0.3 * tableLamp * intensity);

      // Subtle backstage lantern glint through left slanted inspection pane (0.145, 0.42)
      drawGlow(ctx, w, h, 0.145, 0.42, 0.06, 255, 205, 130, 0.16 * lamp2 * intensity);

      // Built-in cabinet overhead spotlight (0.50, 0.28)
      drawGlow(ctx, w, h, 0.5, 0.28, 0.14, 255, 224, 158, 0.32 * domeGlow * intensity);
      drawGlow(ctx, w, h, 0.5, 0.45, 0.14, 230, 218, 180, 0.09 * domeGlow * intensity, 1.4);

      // Lit amber display indicator LED on wooden plinth (0.495, 0.69)
      drawGlow(ctx, w, h, 0.495, 0.69, 0.022, 255, 205, 95, 0.48 * indicatorPulse * intensity);
      ctx.restore();

      // 3. Floating dust motes inside the empty built-in glass cabinet (0.33-0.67, 0.26-0.62)
      ctx.save();
      ctx.beginPath();
      ctx.rect(domeBox.x0 * w, domeBox.y0 * h, (domeBox.x1 - domeBox.x0) * w, (domeBox.y1 - domeBox.y0) * h);
      ctx.clip();

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (dt > 0) {
          m.x += (m.vx + Math.sin(t * 0.7 + m.phase) * 0.003) * dt;
          m.y += m.vy * dt;
          if (m.y < domeBox.y0 + 0.01) {
            m.y = domeBox.y1 - 0.01;
            m.x = domeBox.x0 + 0.02 + ((m.x - domeBox.x0) % (domeBox.x1 - domeBox.x0 - 0.04));
          }
          if (m.x < domeBox.x0 + 0.01) m.x = domeBox.x1 - 0.01;
          if (m.x > domeBox.x1 - 0.01) m.x = domeBox.x0 + 0.01;
        }
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));
        const a = 0.48 * twinkle * intensity;
        ctx.fillStyle = m.warm ? rgba(255, 232, 175, a) : rgba(240, 246, 255, a * 0.85);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, Math.max(0.8, m.size * w), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

function createDispatchRoom() {
  const rng = createRng(hashString('dispatch'));
  const windowBox = { x0: 0.0, x1: 0.62, y0: 0.0, y1: 0.36 };
  const snow = createSnowPool(rng, windowBox, 56, {
    vxMin: -0.009,
    vxMax: 0.005,
    vyMin: 0.02,
    vyMax: 0.048,
    sizeMin: 0.001,
    sizeMax: 0.0024,
    alphaMin: 0.3,
    alphaMax: 0.75,
  });

  // Gentle steam puffs rising above snowflake mug (0.33, 0.54)
  const steam = [];
  for (let i = 0; i < 9; i++) {
    steam.push({
      progress: i / 9,
      speed: 0.17 + rng() * 0.07,
      phase: rng() * Math.PI * 2,
      drift: (rng() - 0.5) * 0.014,
      baseRad: 0.005 + rng() * 0.004,
    });
  }

  // Three dark monitor sub-zones spanning 0.16-0.73, 0.35-0.54
  const monitors = [
    { x0: 0.16, x1: 0.33, y0: 0.36, y1: 0.53, freq: 2.2, phase: 0.0 },
    { x0: 0.36, x1: 0.54, y0: 0.35, y1: 0.54, freq: 3.1, phase: 1.6 },
    { x0: 0.57, x1: 0.73, y0: 0.36, y1: 0.53, freq: 1.8, phase: 3.1 },
  ];

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Shimmering green-teal aurora ribbons + snow clipped to panoramic window (0.0-0.62, 0.0-0.36)
      drawAurora(ctx, w, h, windowBox, t, intensity);
      updateAndDrawSnow(ctx, w, h, snow, windowBox, dt, t, intensity * 0.85);

      // 2. Subtle oscilloscope / aurora scanline shimmer across 3 dark monitors (0.16-0.73, 0.35-0.54)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < monitors.length; i++) {
        const mon = monitors[i];
        const mx = mon.x0 * w;
        const my = mon.y0 * h;
        const mw = (mon.x1 - mon.x0) * w;
        const mh = (mon.y1 - mon.y0) * h;

        ctx.save();
        ctx.beginPath();
        ctx.rect(mx, my, mw, mh);
        ctx.clip();

        // Subtle sweeping vertical scanline bar
        const scanPos = ((t * 0.22 + i * 0.37) % 1) * mh;
        const scanGrad = ctx.createLinearGradient(mx, my + scanPos - mh * 0.18, mx, my + scanPos + mh * 0.18);
        scanGrad.addColorStop(0, 'rgba(45, 212, 191, 0)');
        scanGrad.addColorStop(0.5, rgba(56, 232, 196, 0.1 * intensity));
        scanGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(mx, my, mw, mh);

        // Faint oscilloscope waveform trace
        ctx.beginPath();
        const midY = my + mh * 0.55;
        const waveSteps = 22;
        for (let s = 0; s <= waveSteps; s++) {
          const u = s / waveSteps;
          const x = mx + u * mw;
          const env = Math.sin(u * Math.PI);
          const y =
            midY +
            Math.sin(u * Math.PI * mon.freq * 2 + t * 2.4 + mon.phase) * mh * 0.13 * env +
            Math.sin(u * Math.PI * 7 - t * 3.8 + mon.phase) * mh * 0.04 * env;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(74, 240, 200, 0.22 * intensity);
        ctx.lineWidth = Math.max(1, w * 0.0012);
        ctx.stroke();

        ctx.restore();
      }
      ctx.restore();

      // 3. Warm brass desk-lamp breathing halo (0.19, 0.31)
      const lampBreath = 0.87 + 0.13 * Math.sin(t * 1.1 + 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawGlow(ctx, w, h, 0.19, 0.31, 0.125, 255, 198, 108, 0.34 * lampBreath * intensity);
      drawGlow(ctx, w, h, 0.19, 0.31, 0.045, 255, 232, 174, 0.28 * lampBreath * intensity);
      ctx.restore();

      // 4. Gentle rising steam wisps above snowflake mug (0.33, 0.54)
      ctx.save();
      for (let i = 0; i < steam.length; i++) {
        const s = steam[i];
        if (dt > 0) {
          s.progress = (s.progress + s.speed * dt) % 1;
        }
        const p = s.progress;
        const fade = Math.sin(p * Math.PI);
        const sx = (0.33 + Math.sin(p * 4.5 + s.phase + t * 0.8) * 0.008 + s.drift * p) * w;
        const sy = (0.535 - p * 0.085) * h;
        const rad = (s.baseRad + p * 0.012) * w;

        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        grad.addColorStop(0, rgba(242, 248, 255, 0.17 * fade * intensity));
        grad.addColorStop(1, 'rgba(242, 248, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

function createCarolHallRoom() {
  const rng = createRng(hashString('carol-hall'));
  // Calibrated to carol-hall-v2.webp
  const leftWindow = { x0: 0.0, x1: 0.16, y0: 0.0, y1: 0.56 };
  const snow = createSnowPool(rng, leftWindow, 34, {
    vxMin: -0.006,
    vxMax: 0.004,
    vyMin: 0.024,
    vyMax: 0.052,
    sizeMin: 0.001,
    sizeMax: 0.0023,
  });

  function clipLeftWindow(ctx, w, h) {
    ctx.beginPath();
    ctx.rect(leftWindow.x0 * w, leftWindow.y0 * h, (leftWindow.x1 - leftWindow.x0) * w, (leftWindow.y1 - leftWindow.y0) * h);
  }

  // Twinkling warm golden fairy lights along stage proscenium garland (0.25-0.83, 0.03-0.21)
  const fairyLights = [];
  const bulbCount = 24;
  for (let i = 0; i < bulbCount; i++) {
    const u = i / (bulbCount - 1);
    const nx = 0.25 + u * (0.83 - 0.25);
    const arch = Math.pow(Math.abs(u - 0.5) * 2, 1.7);
    const ny = 0.038 + arch * 0.15 + (rng() - 0.5) * 0.014;
    fairyLights.push({
      x: nx,
      y: Math.max(0.025, Math.min(0.22, ny)),
      phase: rng() * Math.PI * 2,
      speed: 1.3 + rng() * 2.1,
      warmShift: rng(),
    });
  }

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Snow + subtle twilight mist through left snowy window (0.0-0.16, 0.0-0.56)
      updateAndDrawSnow(ctx, w, h, snow, leftWindow, dt, t, intensity * 0.9, clipLeftWindow);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // 2. Warm brass lanterns: left wall (0.24, 0.19), right wall (0.86, 0.21), foreground table (0.08, 0.65)
      const leftLantern = 0.88 + 0.08 * Math.sin(t * 2.1) + 0.04 * Math.sin(t * 5.7);
      const rightLantern = 0.88 + 0.09 * Math.sin(t * 1.9 + 1.4);
      const tableLantern = 0.89 + 0.08 * Math.sin(t * 2.4 + 2.6);

      drawGlow(ctx, w, h, 0.24, 0.19, 0.095, 255, 198, 112, 0.34 * leftLantern * intensity);
      drawGlow(ctx, w, h, 0.24, 0.19, 0.032, 255, 236, 185, 0.3 * leftLantern * intensity);

      drawGlow(ctx, w, h, 0.86, 0.21, 0.085, 255, 198, 112, 0.32 * rightLantern * intensity);
      drawGlow(ctx, w, h, 0.86, 0.21, 0.028, 255, 236, 185, 0.28 * rightLantern * intensity);

      drawGlow(ctx, w, h, 0.08, 0.65, 0.095, 255, 196, 108, 0.34 * tableLantern * intensity);
      drawGlow(ctx, w, h, 0.08, 0.65, 0.032, 255, 236, 185, 0.28 * tableLantern * intensity);

      // 3. Subtle specular crimson glint on the unlit red-filtered stage lamp lens (0.71, 0.30)
      const glint = 0.65 + 0.35 * Math.sin(t * 0.9 + 0.5);
      drawGlow(ctx, w, h, 0.71, 0.3, 0.036, 210, 58, 52, 0.16 * glint * intensity);

      // 4. Twinkling warm golden fairy lights along proscenium garland
      for (let i = 0; i < fairyLights.length; i++) {
        const fl = fairyLights[i];
        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * fl.speed + fl.phase));
        const r = 255;
        const g = Math.round(205 + fl.warmShift * 35);
        const b = Math.round(115 + fl.warmShift * 45);

        drawGlow(ctx, w, h, fl.x, fl.y, 0.02, r, g, b, 0.32 * twinkle * intensity);

        ctx.fillStyle = rgba(255, 248, 220, (0.35 + 0.65 * twinkle) * intensity);
        ctx.beginPath();
        ctx.arc(fl.x * w, fl.y * h, Math.max(1.2, w * 0.0017), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },
  };
}

function createServicePassageRoom() {
  const rng = createRng(hashString('service-passage'));
  const leftWindow = { x0: 0.0, x1: 0.17, y0: 0.0, y1: 0.44 };
  const snow = createSnowPool(rng, leftWindow, 44, {
    vxMin: 0.045,
    vxMax: 0.095,
    vyMin: 0.055,
    vyMax: 0.105,
    sizeMin: 0.0011,
    sizeMax: 0.0023,
    alphaMin: 0.35,
    alphaMax: 0.8,
  });

  const lanterns = [
    { x: 0.39, y: 0.16, rad: 0.115, phase: 0.2 },
    { x: 0.75, y: 0.3, rad: 0.088, phase: 2.1 },
    { x: 0.91, y: 0.35, rad: 0.072, phase: 4.0 },
  ];

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Wind-blown angled snowflakes through left window (0.0-0.17, 0.0-0.44)
      ctx.save();
      ctx.beginPath();
      ctx.rect(leftWindow.x0 * w, leftWindow.y0 * h, (leftWindow.x1 - leftWindow.x0) * w, (leftWindow.y1 - leftWindow.y0) * h);
      ctx.clip();
      drawGlow(ctx, w, h, 0.07, 0.22, 0.16, 150, 195, 245, 0.12 * intensity, 1.35);
      ctx.restore();
      updateAndDrawSnow(ctx, w, h, snow, leftWindow, dt, t, intensity * 0.95, null, { streak: true });

      // 2. Warm caged-lantern glows (0.39, 0.16), (0.75, 0.30), (0.91, 0.35)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        const flicker = 0.89 + 0.08 * Math.sin(t * 1.3 + l.phase) + 0.03 * Math.sin(t * 4.9 + l.phase);
        drawGlow(ctx, w, h, l.x, l.y, l.rad, 255, 196, 108, 0.32 * flicker * intensity);
        drawGlow(ctx, w, h, l.x, l.y, l.rad * 0.36, 255, 234, 178, 0.28 * flicker * intensity);
      }
      ctx.restore();

      // 3. Blinking red recording LED on overhead CCTV camera (0.71, 0.10)
      // Sharp on/off REC blink with slight warm decay
      const recCycle = (t * 0.95) % 1;
      const recBrightness = recCycle < 0.52 ? 1.0 : 0.12;
      drawLed(ctx, w, h, 0.71, 0.1, 245, 42, 42, recBrightness * intensity, 0.02);

      // 4. Pulsing green status LED on rear hatch badge reader (0.63, 0.41)
      const badgePulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2));
      drawLed(ctx, w, h, 0.63, 0.41, 46, 232, 134, badgePulse * intensity, 0.017);
    },
  };
}

function createEngineeringRoom() {
  const rng = createRng(hashString('engineering'));
  const clerestory = { x0: 0.22, x1: 1.0, y0: 0.0, y1: 0.12 };
  const snow = createSnowPool(rng, clerestory, 42, {
    vxMin: -0.012,
    vxMax: 0.008,
    vyMin: 0.016,
    vyMax: 0.034,
    sizeMin: 0.0009,
    sizeMax: 0.0021,
    alphaMin: 0.3,
    alphaMax: 0.75,
  });

  // Diagnostic power-on LEDs on wiring test rig around (0.23, 0.58)
  const rigLeds = [
    { x: 0.222, y: 0.578, color: [52, 232, 138], speed: 2.1, phase: 0.0 },
    { x: 0.232, y: 0.582, color: [248, 196, 72], speed: 3.0, phase: 1.4 },
    { x: 0.241, y: 0.576, color: [64, 214, 245], speed: 1.6, phase: 2.7 },
  ];

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Snow drifting across high clerestory windows (0.22-1.0, 0.0-0.12)
      updateAndDrawSnow(ctx, w, h, snow, clerestory, dt, t, intensity * 0.9);

      // 2. Warm brass desk-lamp halo (0.11, 0.45)
      const lampBreath = 0.88 + 0.12 * Math.sin(t * 1.05 + 0.3);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawGlow(ctx, w, h, 0.11, 0.45, 0.135, 255, 198, 108, 0.36 * lampBreath * intensity);
      drawGlow(ctx, w, h, 0.11, 0.45, 0.048, 255, 236, 178, 0.3 * lampBreath * intensity);
      ctx.restore();

      // 3. Subtle power-on LED pulses on wiring test rig (0.23, 0.58)
      for (let i = 0; i < rigLeds.length; i++) {
        const led = rigLeds[i];
        const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * led.speed + led.phase));
        drawLed(ctx, w, h, led.x, led.y, led.color[0], led.color[1], led.color[2], pulse * intensity, 0.013);
      }

      // 4. Gentle subtle pendulum micro-sway shimmer on spring rig (0.91, 0.40)
      const swayX = Math.sin(t * 1.65) * 0.0055;
      const bobY = Math.cos(t * 3.3) * 0.004;
      const glintAlpha = (0.35 + 0.35 * Math.abs(Math.sin(t * 1.65 + 0.4))) * intensity;
      const sx = 0.91 + swayX;
      const sy = 0.4 + bobY;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawGlow(ctx, w, h, sx, sy, 0.036, 255, 232, 172, 0.24 * glintAlpha, 1.5);

      // Delicate vertical metallic specular arc / crosshair shimmer
      const px = sx * w;
      const py = sy * h;
      const arm = w * 0.011;
      ctx.strokeStyle = rgba(255, 244, 214, 0.38 * glintAlpha);
      ctx.lineWidth = Math.max(1, w * 0.0011);
      ctx.beginPath();
      ctx.moveTo(px - arm * 0.55, py);
      ctx.lineTo(px + arm * 0.55, py);
      ctx.moveTo(px, py - arm);
      ctx.lineTo(px, py + arm);
      ctx.stroke();
      ctx.restore();
    },
  };
}

function createQuarantineRoom() {
  const rng = createRng(hashString('quarantine'));
  const leftArch = { x0: 0.0, x1: 0.15, y0: 0.12, y1: 0.75 };
  const rightWin = { x0: 0.89, x1: 1.0, y0: 0.05, y1: 0.48 };

  const snowLeft = createSnowPool(rng, leftArch, 34, {
    vxMin: 0.006,
    vxMax: 0.02,
    vyMin: 0.022,
    vyMax: 0.05,
    sizeMin: 0.001,
    sizeMax: 0.0023,
  });
  const snowRight = createSnowPool(rng, rightWin, 26, {
    vxMin: -0.018,
    vxMax: -0.005,
    vyMin: 0.022,
    vyMax: 0.05,
    sizeMin: 0.001,
    sizeMax: 0.0023,
  });

  // Cold blue draft mist puffs drifting in from left archway & right window
  const mistPuffs = [];
  for (let i = 0; i < 8; i++) {
    const isLeft = i < 5;
    mistPuffs.push({
      isLeft,
      progress: (i % (isLeft ? 5 : 3)) / (isLeft ? 5 : 3),
      speed: 0.11 + rng() * 0.06,
      yBase: isLeft ? 0.26 + rng() * 0.42 : 0.14 + rng() * 0.28,
      rad: 0.055 + rng() * 0.04,
      phase: rng() * Math.PI * 2,
    });
  }

  // Subtle motes inside overhead downlight cones above Lockers Q2 (0.40) & Q3 (0.57)
  const coneMotes = [];
  for (let i = 0; i < 16; i++) {
    const cx = i < 8 ? 0.4 : 0.57;
    coneMotes.push({
      cx,
      xOff: (rng() - 0.5) * 0.08,
      y: 0.12 + rng() * 0.42,
      vy: 0.004 + rng() * 0.006,
      phase: rng() * Math.PI * 2,
      size: 0.0008 + rng() * 0.0013,
    });
  }

  function drawDownlightCone(ctx, w, h, nx, ny, pulse, intensity) {
    const topX = nx * w;
    const topY = ny * h;
    const botY = (ny + 0.48) * h;
    const topHalf = w * 0.024;
    const botHalf = w * 0.082;

    const grad = ctx.createLinearGradient(topX, topY, topX, botY);
    grad.addColorStop(0, rgba(255, 224, 158, 0.24 * pulse * intensity));
    grad.addColorStop(0.45, rgba(255, 214, 138, 0.11 * pulse * intensity));
    grad.addColorStop(1, 'rgba(255, 214, 138, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(topX - topHalf, topY);
    ctx.lineTo(topX + topHalf, topY);
    ctx.lineTo(topX + botHalf, botY);
    ctx.lineTo(topX - botHalf, botY);
    ctx.closePath();
    ctx.fill();

    // Lamp source halo
    drawGlow(ctx, w, h, nx, ny, 0.055, 255, 228, 168, 0.34 * pulse * intensity);
  }

  return {
    render(ctx, w, h, dt, t, intensity) {
      // 1. Cold blue draft mist & drifting snowflakes through left archway & right window
      for (let i = 0; i < mistPuffs.length; i++) {
        const m = mistPuffs[i];
        if (dt > 0) {
          m.progress = (m.progress + m.speed * dt) % 1;
        }
        const fade = Math.sin(m.progress * Math.PI);
        const nx = m.isLeft ? 0.01 + m.progress * 0.13 : 0.99 - m.progress * 0.1;
        const ny = m.yBase + Math.sin(t * 0.7 + m.phase) * 0.018;
        drawGlow(ctx, w, h, nx, ny, m.rad, 130, 192, 245, 0.14 * fade * intensity, 0.75);
      }

      updateAndDrawSnow(ctx, w, h, snowLeft, leftArch, dt, t, intensity * 0.88, null, { tint: [208, 234, 255] });
      updateAndDrawSnow(ctx, w, h, snowRight, rightWin, dt, t, intensity * 0.88, null, { tint: [208, 234, 255] });

      // 2. Warm overhead downlight cones above Lockers Q2 (0.40, 0.10) & Q3 (0.57, 0.10)
      const q2Pulse = 0.9 + 0.1 * Math.sin(t * 0.95);
      const q3Pulse = 0.9 + 0.1 * Math.sin(t * 0.95 + 1.8);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawDownlightCone(ctx, w, h, 0.4, 0.1, q2Pulse, intensity);
      drawDownlightCone(ctx, w, h, 0.57, 0.1, q3Pulse, intensity);

      for (let i = 0; i < coneMotes.length; i++) {
        const cm = coneMotes[i];
        if (dt > 0) {
          cm.y += cm.vy * dt;
          if (cm.y > 0.54) cm.y = 0.13;
        }
        const mx = (cm.cx + cm.xOff + Math.sin(t * 0.8 + cm.phase) * 0.004) * w;
        const my = cm.y * h;
        const fade = Math.sin(((cm.y - 0.12) / 0.42) * Math.PI);
        ctx.fillStyle = rgba(255, 236, 190, 0.34 * fade * intensity);
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(0.8, cm.size * w), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Steady pulsing green LED on wall intake sensor (0.72, 0.37)
      const sensorPulse = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.0));
      drawLed(ctx, w, h, 0.72, 0.37, 48, 236, 140, sensorPulse * intensity, 0.018);
    },
  };
}

const ROOM_FACTORIES = {
  gallery: createGalleryRoom,
  dispatch: createDispatchRoom,
  'carol-hall': createCarolHallRoom,
  'service-passage': createServicePassageRoom,
  engineering: createEngineeringRoom,
  quarantine: createQuarantineRoom,
};

/**
 * Mount the ambient canvas atmosphere overlay inside a 16:9 room container.
 *
 * @param {HTMLElement|string} containerEl - Target room stage element or selector
 * @param {string} roomId - One of ROOM_IDS ('gallery', 'dispatch', 'carol-hall', 'service-passage', 'engineering', 'quarantine')
 * @param {object} [options]
 * @param {boolean} [options.reducedMotion] - Explicit override; defaults to OS `prefers-reduced-motion: reduce`
 * @param {number} [options.maxDpr=2] - Maximum devicePixelRatio for crisp 60fps rendering
 * @param {number} [options.intensity=1] - Global effect intensity multiplier (0..1.5)
 * @returns {{ setRoom(roomId: string): void, setReducedMotion(bool: boolean): void, triggerPulse(x: number, y: number, color?: string): void, destroy(): void }}
 */
function mountRoomAtmosphere(containerEl, roomId = 'gallery', options = {}) {
  const container =
    typeof containerEl === 'string' && typeof document !== 'undefined'
      ? document.querySelector(containerEl)
      : containerEl;

  if (!container) {
    throw new Error('mountRoomAtmosphere: containerEl not found.');
  }

  const maxDpr = typeof options.maxDpr === 'number' && options.maxDpr > 0 ? options.maxDpr : 2;
  const intensity = typeof options.intensity === 'number' ? Math.max(0, Math.min(1.5, options.intensity)) : 1;

  // Create overlay canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'ns-atmosphere-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  canvas.tabIndex = -1;
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.display = 'block';

  // Ensure container is positioned so absolute canvas aligns to the 16:9 plate
  if (typeof window !== 'undefined' && window.getComputedStyle) {
    const pos = window.getComputedStyle(container).position;
    if (pos === 'static') {
      container.style.position = 'relative';
    }
  }

  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  // State
  let destroyed = false;
  let rafId = null;
  let lastTimestamp = null;
  let elapsed = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let activeRoomId = ROOM_FACTORIES[roomId] ? roomId : 'gallery';
  let activeRoom = ROOM_FACTORIES[activeRoomId]();
  const pulses = [];

  // Media query for OS reduced motion preference
  const motionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  let manualReducedMotion = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : null;

  function isReducedMotion() {
    if (manualReducedMotion !== null) return manualReducedMotion;
    return Boolean(motionQuery && motionQuery.matches);
  }

  function syncReducedMotionAttr() {
    const reduced = isReducedMotion();
    if (container && container.dataset) {
      container.dataset.reducedMotion = reduced ? 'true' : 'false';
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width || container.clientWidth || 1280));
    const nextH = Math.max(1, Math.round(rect.height || container.clientHeight || Math.round((nextW * 9) / 16)));
    const nextDpr = Math.min(maxDpr, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);

    if (nextW !== width || nextH !== height || nextDpr !== dpr) {
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    }

    if (isReducedMotion()) {
      renderStaticFrame();
    }
  }

  function drawPulses(dt) {
    if (!pulses.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.age += dt;
      if (p.age >= p.duration) {
        pulses.splice(i, 1);
        continue;
      }
      const u = p.age / p.duration;
      const easeOut = 1 - Math.pow(1 - u, 3);
      const alpha = (1 - u) * (1 - u);
      const cx = p.x * width;
      const cy = p.y * height;
      const maxRad = width * 0.085;
      const rad = Math.max(2, maxRad * (0.14 + 0.86 * easeOut));

      // Soft inner flash glow
      drawGlow(ctx, width, height, p.x, p.y, 0.048 * (1 - u * 0.35), p.rgb.r, p.rgb.g, p.rgb.b, 0.42 * alpha);

      // Expanding radar ring
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(p.rgb.r, p.rgb.g, p.rgb.b, 0.75 * alpha);
      ctx.lineWidth = Math.max(1.2, width * 0.0022 * (1 - u * 0.5));
      ctx.stroke();

      // Secondary trailing ring
      if (u > 0.12) {
        const u2 = (u - 0.12) / 0.88;
        const rad2 = Math.max(1, maxRad * 0.72 * (1 - Math.pow(1 - u2, 2.5)));
        ctx.beginPath();
        ctx.arc(cx, cy, rad2, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(255, 245, 214, 0.45 * (1 - u2));
        ctx.lineWidth = Math.max(1, width * 0.0014);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function renderFrame(dt, t) {
    if (!ctx || width <= 0 || height <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (activeRoom) {
      activeRoom.render(ctx, width, height, dt, t, intensity);
    }
    if (dt > 0) {
      drawPulses(dt);
    }
  }

  /** Renders one crisp, calm static frame (used under reduced motion). */
  function renderStaticFrame() {
    renderFrame(0, 1.25);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  }

  function tick(timestamp) {
    if (destroyed || isReducedMotion() || (typeof document !== 'undefined' && document.hidden)) {
      stopLoop();
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    // Cap dt at 50ms to prevent simulation jumps after tab throttling
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;
    elapsed += dt;

    renderFrame(dt, elapsed);
    rafId = requestAnimationFrame(tick);
  }

  function startOrPause() {
    if (destroyed) return;
    syncReducedMotionAttr();
    if (isReducedMotion()) {
      stopLoop();
      pulses.length = 0;
      renderStaticFrame();
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) {
      stopLoop();
      return;
    }
    if (rafId === null) {
      lastTimestamp = null;
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleVisibilityChange() {
    startOrPause();
  }

  function handleMotionQueryChange() {
    if (manualReducedMotion === null) {
      startOrPause();
    }
  }

  // Observe container resizes
  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
  } else if (typeof window !== 'undefined') {
    window.addEventListener('resize', resize, { passive: true });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionQueryChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionQueryChange);
    }
  }

  // Initial layout & start
  resize();
  startOrPause();

  return {
    setRoom(nextRoomId) {
      if (destroyed) return;
      const resolved = ROOM_FACTORIES[nextRoomId] ? nextRoomId : 'gallery';
      activeRoomId = resolved;
      activeRoom = ROOM_FACTORIES[resolved]();
      pulses.length = 0;
      if (isReducedMotion()) {
        renderStaticFrame();
      }
    },

    setReducedMotion(enabled) {
      if (destroyed) return;
      manualReducedMotion = Boolean(enabled);
      startOrPause();
    },

    triggerPulse(x, y, color = DEFAULT_PULSE_COLOR) {
      if (destroyed) return;
      const nx = x > 1 && width > 0 ? x / width : Math.max(0, Math.min(1, Number(x) || 0.5));
      const ny = y > 1 && height > 0 ? y / height : Math.max(0, Math.min(1, Number(y) || 0.5));
      const rgb = parseColorToRgb(color || DEFAULT_PULSE_COLOR);

      // Under reduced motion, respect no-animation rule (no continuous rAF loop)
      if (isReducedMotion()) {
        renderStaticFrame();
        return;
      }

      pulses.push({
        x: nx,
        y: ny,
        rgb,
        age: 0,
        duration: 0.9,
      });

      if (rafId === null && !(typeof document !== 'undefined' && document.hidden)) {
        startOrPause();
      }
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      pulses.length = 0;

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      } else if (typeof window !== 'undefined') {
        window.removeEventListener('resize', resize);
      }

      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }

      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', handleMotionQueryChange);
        } else if (typeof motionQuery.removeListener === 'function') {
          motionQuery.removeListener(handleMotionQueryChange);
        }
      }

      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    },
  };
}

const NorthStarAtmosphere = Object.freeze({
  ROOM_IDS,
  mountRoomAtmosphere,
});

if (typeof window !== 'undefined') {
  window.NorthStarAtmosphere = NorthStarAtmosphere;
}



return { mountRoomAtmosphere };
})();
function showNotebook() {
  const menu = el('div', '', 'exhibit-menu');
  if (!state.discovered.length) menu.append(el('p', 'You can reopen anything you have inspected. Start with the Gallery display card or the Dispatch briefing.'));
  for (const id of state.discovered) {
    const exhibit = byId.get(id);
    if (exhibit) menu.append(button(exhibit.title + (state.pinned.includes(id) ? ' (pinned)' : ''),
      () => openExhibit(id, showNotebook)));
  }
  const notesLabel = el('label', 'Your investigation notes');
  notesLabel.htmlFor = 'notes';
  const notes = el('textarea');
  notes.id = 'notes';
  notes.value = state.notes;
  notes.addEventListener('input', () => { state.notes = notes.value; save(); });
  showDialog('Evidence notebook', fragment(menu, notesLabel, notes, button('Compare clues', showComparisons)));
}

function references(ids, callback) {
  const list = el('div', '', 'evidence-links');
  for (const id of ids) {
    const exhibit = byId.get(id);
    if (exhibit && state.discovered.includes(id)) {
      list.append(button(exhibit.title, () => openExhibit(id, callback)));
    }
  }
  return list;
}

function showComparisons() {
  const results = el('div', '', 'lead-menu');
  const pending = readyPuzzles().filter((puzzle) => !state.solutions.includes(puzzle.id));
  if (!pending.length) results.append(el('p', 'Inspect records in more than one room to uncover a lead you can test.'));
  for (const puzzle of pending) results.append(button(puzzle.title, () => openPuzzle(puzzle), 'primary'));
  const solved = puzzles.filter((puzzle) => state.solutions.includes(puzzle.id));
  for (const puzzle of solved) results.append(button('Confirmed · ' + puzzle.title, () => openPuzzle(puzzle)));
  const pinned = el('section', '', 'pinned-panel');
  pinned.append(el('h3', 'Pinned exhibits'));
  if (!state.pinned.length) pinned.append(el('p', 'Pin an exhibit while inspecting it to keep it handy here.'));
  else {
    pinned.append(references(state.pinned, showComparisons));
    if (state.pinned.length >= 2) pinned.append(button('View two exhibits side by side', () => showSideBySide()));
  }
  showDialog('Compare clues', fragment(el('h3', 'Leads you can test', 'group-label'), results, pinned,
    button('Open notebook', showNotebook)));
}

function showSideBySide(selected = state.pinned.slice(-2)) {
  const columns = el('div', '', 'side-by-side');
  for (const [i, id] of selected.entries()) {
    const panel = el('section', '', 'side-exhibit');
    const label = el('label', i === 0 ? 'Left exhibit' : 'Right exhibit');
    label.htmlFor = 'compare-' + i;
    const picker = el('select');
    picker.id = label.htmlFor;
    for (const exhibitId of state.pinned) {
      const opt = el('option', byId.get(exhibitId).title);
      opt.value = exhibitId;
      picker.append(opt);
    }
    picker.value = id;
    picker.addEventListener('change', () => {
      const changed = [...selected];
      changed[i] = picker.value;
      showSideBySide(changed);
      $(picker.id).focus();
    });
    const media = lookupMedia(id);
    panel.append(label, picker, renderExhibit(byId.get(id), { image: media.image }, media.portrait));
    columns.append(panel);
  }
  showDialog('Compare pinned exhibits', fragment(columns, button('Back to leads', showComparisons)));
}

function feedbackRegion() {
  const feedback = el('p', '', 'feedback');
  feedback.setAttribute('role', 'status');
  return feedback;
}

function openPuzzle(puzzle) {
  const next = () => openPuzzle(puzzle);
  const found = references(puzzle.requires, next);
  if (state.solutions.includes(puzzle.id)) {
    showDialog(puzzle.title, fragment(el('p', puzzle.success), found, button('Back to comparisons', showComparisons)));
    return;
  }
  const form = el('form', '', 'exhibit-section');
  let options;
  if (puzzle.lookup) {
    const label = el('label', puzzle.lookup.label);
    label.htmlFor = 'deduction-lookup';
    const field = el('input');
    field.id = label.htmlFor;
    field.name = 'deduction';
    field.required = true;
    field.autocomplete = 'off';
    options = fragment(label, field);
  } else {
    options = el('fieldset', '', 'choice-list');
    options.append(el('legend', 'Choose the explanation that fits the evidence'));
    for (const option of puzzle.options) {
      const label = el('label', '', 'choice');
      const field = el('input');
      field.type = 'radio';
      field.name = 'deduction';
      field.value = option.value;
      field.required = true;
      label.append(field, el('span', option.label));
      options.append(label);
    }
  }
  const check = el('button', 'Check deduction', 'primary');
  check.type = 'submit';
  const feedback = feedbackRegion();
  const detail = el('details');
  detail.append(el('summary', 'Ask for a hint'), el('p', puzzle.hint));
  form.append(options, check, feedback);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const response = solvePuzzle(state, puzzle.id, new FormData(form).get('deduction'));
    feedback.textContent = response.message;
    feedback.dataset.result = response.ok ? 'pass' : 'retry';
    if (response.ok) {
      form.querySelectorAll('input').forEach((input) => { input.disabled = true; });
      check.disabled = true;
      save();
      refreshCase();
      back.focus();
    }
  });
  const back = button('Back to comparisons', showComparisons);
  showDialog(puzzle.title, fragment(el('p', puzzle.prompt), el('h3', 'Exhibits for this lead', 'group-label'),
    found, form, detail, back));
}

const verdictSources = {
  route: ['rear-hatch-access-log'],
  person: ['corridor-camera'],
  recovery: ['recovered-beacon'],
  reason: ['mara-safety-report', 'y8-beacon-alignment-report']
};

function selectField(id, caption, entries, prior) {
  const label = el('label', caption);
  label.htmlFor = id;
  const select = el('select');
  select.id = id;
  select.name = id;
  select.required = true;
  const placeholder = el('option', 'Choose…');
  placeholder.value = '';
  select.append(placeholder);
  for (const entry of entries) {
    const item = el('option', entry.label);
    item.value = entry.value;
    select.append(item);
  }
  select.value = prior || '';
  return { label, select };
}

function createVerdictForm() {
  const form = el('form', '', 'exhibit-section');
  const visited = state.discovered.map((id) => byId.get(id)).filter(Boolean)
    .map((exhibit) => ({ value: exhibit.id, label: exhibit.title }));
  for (const question of verdictQuestions) {
    const group = el('fieldset', '', 'verdict-group');
    const claim = selectField(question.id, 'Your finding', question.options, state.answerDraft[question.id]);
    const sourceId = question.id + '-evidence';
    const source = selectField(sourceId, 'Exhibit that supports it', visited, state.answerDraft[sourceId]);
    group.append(el('legend', question.label), claim.label, claim.select, source.label, source.select);
    form.append(group);
  }
  const submit = el('button', 'Submit verdict', 'primary');
  submit.type = 'submit';
  const feedback = feedbackRegion();
  form.append(submit, feedback);
  form.addEventListener('change', () => {
    state.answerDraft = Object.fromEntries(new FormData(form));
    save();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(form));
    const unsupported = verdictQuestions.find((question) => !verdictSources[question.id]?.includes(answers[question.id + '-evidence']));
    if (unsupported) {
      feedback.textContent = 'Recheck the exhibit for “' + unsupported.label + '”. Choose a record that directly supports your finding.';
      feedback.dataset.result = 'retry';
      return;
    }
    const result = submitVerdict(state, answers);
    feedback.textContent = result.message;
    feedback.dataset.result = result.ok ? 'pass' : 'retry';
    if (result.ok) {
      save();
      refreshCase();
      showOutcome();
    }
  });
  return form;
}

function showVerdict() {
  if (state.verdict) return showOutcome();
  const core = puzzles.filter((puzzle) => !puzzle.optional);
  const unconfirmed = core.filter((puzzle) => !state.solutions.includes(puzzle.id));
  const unread = [...new Set(Object.values(verdictRequirements).flat())]
    .map((id) => byId.get(id)).filter((e) => e && !state.discovered.includes(e.id));
  const intro = el('p', 'Build a case for what happened. Each finding needs an exhibit that supports it.');
  if (unconfirmed.length || unread.length || !state.timeline.confirmed) {
    const claims = el('ol', '', 'case-evidence-list');
    claims.append(...verdictQuestions.map((question) => el('li', question.label)));
    const work = el('div', '', 'exhibit-section');
    if (unconfirmed.length) work.append(el('p', 'Leads still to confirm: ' + unconfirmed.map((puzzle) => puzzle.title).join(' · ')));
    const rooms = [...new Set(unread.filter((exhibit) => available(exhibit, state)).map((exhibit) => manifest.rooms[exhibit.room].label))];
    if (rooms.length) work.append(el('p', 'Check for unread case evidence in ' + rooms.join(', ') + '.'));
    const needed = unread.filter((exhibit) => available(exhibit, state)).map((exhibit) => exhibit.title);
    if (needed.length) {
      const details = el('details');
      const list = el('ul');
      list.append(...needed.map((title) => el('li', title)));
      details.append(el('summary', 'Show the records still needed'), list);
      work.append(details);
    }
    if (!state.timeline.confirmed) work.append(button('Build the event timeline', showTimeline));
    showDialog('Dispatch case board', fragment(intro, claims, work, button('Back to comparisons', showComparisons)));
    return;
  }
  showDialog('Dispatch case board', fragment(intro, createVerdictForm(), button('Back to comparisons', showComparisons)));
}

function timelineEvents() {
  const data = (id) => byId.get(id).content;
  return [
    { id: 'corridor-camera', label: 'Camera records the covered trolley', time: data('corridor-camera').time },
    { id: 'rear-hatch-access-log', label: 'Rear hatch opens', time: data('rear-hatch-access-log').rows[0].time },
    { id: 'rehearsal-recording', label: 'Rehearsal cracker snaps', time: data('rehearsal-recording').frames[1].time },
    { id: 'cradle-load-record', label: 'Cradle registers removal', time: data('cradle-load-record').rows[0].time }
  ];
}

function showTimeline() {
  const events = timelineEvents();
  const discovered = events.filter((event) => state.discovered.includes(event.id));
  const sourceList = references(discovered.map(({ id }) => id), showTimeline);
  const form = el('form', '', 'exhibit-section');
  const intro = el('p', 'Put the four records in order on the station clock. Use the sources to check when each event actually happened.');
  if (discovered.length !== events.length) {
    const rooms = [...new Set(events.filter((event) => !state.discovered.includes(event.id))
      .map(({ id }) => manifest.rooms[byId.get(id).room].label))];
    showDialog('Event timeline', fragment(intro, sourceList,
      el('p', 'You have ' + discovered.length + ' of the 4 timestamped records. Check ' + rooms.join(' and ') + '.')));
    return;
  }
  const inputIds = ['first-event', 'second-event', 'third-event', 'fourth-event'];
  inputIds.forEach((id, i) => {
    const entry = selectField(id, ['First', 'Second', 'Third', 'Fourth'][i] + ' event',
      events.map((event) => ({ value: event.id, label: event.label })), state.timeline[id]);
    form.append(entry.label, entry.select);
  });
  const action = el('button', 'Check the timeline', 'primary');
  action.type = 'submit';
  const feedback = feedbackRegion();
  if (state.timeline.confirmed) feedback.textContent = 'Timeline confirmed. The hatch opened before the cradle registered a removal.';
  form.append(action, feedback);
  form.addEventListener('change', () => {
    state.timeline = Object.fromEntries(new FormData(form));
    save();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selections = Object.fromEntries(new FormData(form));
    const ordered = [...events].sort((a,b) => a.time.localeCompare(b.time));
    const ok = inputIds.every((id, i) => selections[id] === ordered[i].id);
    state.timeline = { ...selections, confirmed: ok };
    save();
    feedback.dataset.result = ok ? 'pass' : 'retry';
    feedback.textContent = ok ? 'Timeline confirmed. The hatch opened before the cradle registered a removal.'
      : 'Check the timestamp on each record. Use every event once.';
  });
  showDialog('Event timeline', fragment(intro, sourceList, form, button('Open case board', showVerdict)));
}

function showOutcome() {
  const result = el('p', 'Mara moved the beacon to quarantine after reporting the guidance fault. Dispatch has accepted your evidence and is keeping the flight on hold.', 'group-label');
  showDialog('Case accepted', fragment(
    result,
    button('Interview Mara again', () => openExhibit('mara-final-interview', showOutcome)),
    button(state.retestRequested ? 'View retest request' : 'Request Engineering retest', () => {
      state.retestRequested = true;
      refreshCase();
      save();
      openExhibit('dispatch-retest', showOutcome);
    }, 'primary'),
    button('Try the individual science check', showTransfer),
    button('Review your evidence', showNotebook)
  ));
}

function showTransfer() {
  showDialog('Individual science check', fragment(el('p', transferTask), el('p', 'Answer this one on your own in your book.'),
    button('Back to case outcome', showOutcome)));
}

function showHint() {
  const todo = puzzles.filter((puzzle) => !puzzle.optional && !state.solutions.includes(puzzle.id));
  const ready = todo.find((puzzle) => puzzle.requires.every((id) => state.discovered.includes(id)));
  const active = ready || todo[0];
  if (!active) {
    showDialog('Dispatch hint', fragment(el('p', 'Open the case board to make your final argument.'), button('Open case board', showVerdict)));
    return;
  }
  const missing = active.requires.filter((id) => !state.discovered.includes(id)).map((id) => byId.get(id)).filter(Boolean);
  const openRooms = [...new Set(missing.filter((exhibit) => available(exhibit, state)).map((exhibit) => manifest.rooms[exhibit.room].label))];
  const prompt = ready ? active.hint : openRooms.length
    ? 'Look for supporting evidence in ' + openRooms.join(' and ') + '.'
    : 'Follow the objects you have already found, then return to the record you are trying to open.';
  showDialog('Dispatch hint', fragment(el('p', prompt), ...(ready ? [button('Open this lead', () => openPuzzle(ready))] : [])));
}

const { createState, puzzles, available, solvePuzzle, submitVerdict, verdictQuestions, verdictRequirements, normalizeTag } = caseRules;
const $ = (id) => document.getElementById(id);
const { manifest, exhibits, transferTask } = playerData;
const byId = new Map(exhibits.map((exhibit) => [exhibit.id, exhibit]));
const roomOrder = ['gallery', 'dispatch', 'carol-hall', 'service-passage', 'engineering', 'quarantine'];
const caselogKey = 'missing-north-star-year8-v1';
const dialog = $('dialog');
const body = $('dialog-body');
let previousFocus;
let previousHotspot;
let noticeTimer;
let tutorialOpen = false;
let state = restoreCase();
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const roomAtmosphere = roomEffects.mountRoomAtmosphere?.($('scene'), state.room, { intensity: .52 });
const wind = new Audio(mediaPath(manifest.audio['station-wind'].src));
wind.loop = true;
wind.volume = .26;

function mediaPath(src) {
  return 'assets/' + src;
}

function newCase() {
  return {
    ...createState(), room: manifest.startRoom, pinned: [], answerDraft: {},
    timeline: {}, notes: '', sound: false, tutorialSeen: false
  };
}

function restoreCase() {
  const fresh = newCase();
  try {
    const saved = JSON.parse(localStorage.getItem(caselogKey));
    if (!saved || !manifest.rooms[saved.room] || !Array.isArray(saved.discovered)
      || !Array.isArray(saved.solutions) || !Array.isArray(saved.locations)
      || !Array.isArray(saved.pinned) || !saved.choices || typeof saved.choices !== 'object') return fresh;
    return { ...fresh, ...saved };
  } catch {
    return fresh;
  }
}

function save() {
  try { localStorage.setItem(caselogKey, JSON.stringify(state)); } catch { /* The case remains playable in memory. */ }
}

function announce(message) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  noticeTimer = setTimeout(() => { $('notice').textContent = ''; }, 5000);
}

function el(tag, copy, className) {
  const node = document.createElement(tag);
  if (copy !== undefined) node.textContent = copy;
  if (className) node.className = className;
  return node;
}

function button(copy, action, className) {
  const node = el('button', copy, className);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function showDialog(title, content) {
  const wasOpen = dialog.open;
  if (!wasOpen) {
    previousFocus = document.activeElement;
    previousHotspot = previousFocus?.dataset.hotspot;
  }
  pauseExhibitAudio();
  $('dialog-title').textContent = title;
  body.replaceChildren(content);
  if (!wasOpen) dialog.showModal();
  dialog.scrollTop = 0;
  $('dialog-title').focus();
}

function pauseExhibitAudio() {
  for (const audio of body.querySelectorAll('audio')) audio.pause();
}

function fragment(...nodes) {
  const result = document.createDocumentFragment();
  result.append(...nodes);
  return result;
}

function showTutorial(openingCase = false) {
  const steps = el('ol', undefined, 'tutorial-steps');
  for (const [title, description] of [
    ['Inspect evidence', 'Tap a + or choose an object under Inspect the room. Open each exhibit to add it to your notebook. Use the Station map to explore.'],
    ['Compare clues', 'Open Compare clues once you’ve found the records for a lead. Choose an explanation or enter a code, then select Check deduction.'],
    ['Submit your verdict', 'Use Build timeline to put the events in order. Once your main leads and records are ready, open the case board. Choose a finding and a supporting exhibit for each claim, then select Submit verdict.']
  ]) {
    const step = el('li');
    step.append(el('h3', title), el('p', description));
    steps.append(step);
  }
  tutorialOpen = true;
  showDialog('How to play', fragment(steps,
    button(openingCase ? 'Start investigating' : 'Back to the case', () => dialog.close(), 'primary')
  ));
  if (openingCase) previousFocus = $('scene-title');
}

function lookupMedia(exhibitId) {
  const image = manifest.exhibitImages[exhibitId];
  const audio = Object.values(manifest.audio).find((clip) => clip.exhibit === exhibitId);
  const portrait = Object.values(manifest.portraits || {}).find((entry) => entry.exhibits.includes(exhibitId));
  const localize = (entry) => entry && { ...entry, src: mediaPath(entry.src),
    ...(entry.captions ? { captions: entry.captionData || mediaPath(entry.captions) } : {}) };
  return { image: localize(image), audio: localize(audio), portrait: localize(portrait) };
}

function openExhibit(id, back) {
  const exhibit = byId.get(id);
  if (!exhibit || !available(exhibit, state)) return;
  if (id === 'cradle-load-record' && !state.choices['cradle-load-record']) {
    openCradleLookup(back);
    return;
  }
  if (!state.discovered.includes(id)) state.discovered.push(id);
  const media = lookupMedia(id);
  const rendered = renderExhibit(exhibit, media, media.portrait);
  const actions = el('div', '', 'action-row');
  const pinButton = button(state.pinned.includes(id) ? 'Remove from comparison' : 'Pin for comparison', () => {
    const alreadyPinned = state.pinned.includes(id);
    state.pinned = alreadyPinned ? state.pinned.filter((item) => item !== id) : [...state.pinned, id];
    pinButton.textContent = alreadyPinned ? 'Pin for comparison' : 'Remove from comparison';
    save();
    announce(alreadyPinned ? 'Exhibit removed from comparison.' : 'Exhibit pinned for comparison.');
  });
  actions.append(pinButton);
  if (media.image) {
    const fullImage = el('a', 'Open full-size exhibit image', 'plain-button');
    fullImage.href = media.image.src;
    fullImage.target = '_blank';
    fullImage.rel = 'noopener';
    actions.append(fullImage);
  }
  if (back) actions.append(button('Back', back));
  else actions.append(button('Close exhibit', () => dialog.close()));
  showDialog(exhibit.title, fragment(rendered, actions));
  refreshCase();
  save();
}

function openCradleLookup(back) {
  const form = el('form', '', 'exhibit-section');
  const label = el('label', 'Equipment serial');
  label.htmlFor = 'lookup-serial';
  const field = el('input');
  field.id = label.htmlFor;
  field.required = true;
  field.autocomplete = 'off';
  const submit = el('button', 'Find cradle record', 'primary');
  submit.type = 'submit';
  const feedback = feedbackRegion();
  form.append(label, field, submit, feedback);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const serial = byId.get('cradle-load-record').content.assetSerial;
    if (!state.discovered.includes('gallery-display-card') || normalizeTag(field.value) !== normalizeTag(serial)) {
      feedback.dataset.result = 'retry';
      feedback.textContent = 'Check the serial on the Gallery display card and try again.';
      return;
    }
    state.choices['cradle-load-record'] = serial;
    save();
    openExhibit('cradle-load-record', back);
  });
  const intro = el('p', 'Find the asset serial on the Gallery display card, then use it to retrieve the independent cradle log.');
  showDialog('Cradle equipment lookup', fragment(intro, form, ...(back ? [button('Back', back)] : [])));
}

function visibleExhibits(hotspot) {
  return hotspot.exhibits.map((id) => byId.get(id))
    .filter((exhibit) => exhibit && available(exhibit, state));
}

function inspectSpot(hotspot) {
  const list = visibleExhibits(hotspot);
  if (hotspot.id === 'covered-trolley' && !state.discovered.includes('ring-trolley')) {
    showTrolleyBay(hotspot);
    return;
  }
  if (hotspot.id === 'locker-q3' && !state.locations.includes('Q3')) {
    showDialog('Locker Q3', fragment(
      el('p', 'The steel door is closed. You can inspect the locker and check anything inside against the Gallery record.'),
      button('Open locker Q3', () => {
        state.locations.push('Q3');
        save();
        openExhibit('recovered-beacon', () => inspectSpot(hotspot));
      }, 'primary')
    ));
    return;
  }
  if (list.length === 1) {
    openExhibit(list[0].id);
    return;
  }
  const menu = el('div', '', 'exhibit-menu');
  if (!list.length) menu.append(el('p', 'Follow the transfer slip and programme to identify the records for this trolley.'));
  for (const exhibit of list) menu.append(button(exhibit.title, () => openExhibit(exhibit.id, () => inspectSpot(hotspot))));
  showDialog(hotspot.label, menu);
}

function showTrolleyBay(hotspot) {
  const bay = el('div', '', 'trolley-bay');
  const tags = [
    { mark: 'Four calling birds', tag: 'TR-04', icon: '♧', count: 4 },
    { mark: 'Five gold rings', tag: 'TR-05', icon: '◯', count: 5 },
    { mark: 'Six geese', tag: 'TR-06', icon: '◇', count: 6 }
  ];
  for (const entry of tags) {
    const choice = button('', () => {
      if (entry.tag === 'TR-05') {
        openExhibit('ring-trolley', () => inspectSpot(hotspot));
      } else {
        showDialog('Trolley equipment plate', fragment(
          el('p', entry.mark + ' · Equipment tag ' + entry.tag),
          el('p', 'Check this mark against the day named on the transfer slip.'),
          button('Return to the trolley bay', () => showTrolleyBay(hotspot))
        ));
      }
    }, 'trolley-option');
    const glyphs = el('span', entry.icon.repeat(entry.count), 'trolley-mark');
    glyphs.setAttribute('aria-hidden','true');
    choice.append(glyphs, el('span', 'Inspect ' + entry.mark.toLowerCase() + ' stencil'));
    bay.append(choice);
  }
  showDialog('Trolley bay', fragment(
    el('p', 'Three pool trolleys have different carol stencils. Find the one named in the transfer slip. Inspect its plate to get its equipment tag.'),
    bay,
    references(['transfer-slip','carol-programme'], () => showTrolleyBay(hotspot))
  ));
}

function renderRoom() {
  const room = manifest.rooms[state.room];
  const photo = $('scene-image');
  if (photo.getAttribute('src') !== mediaPath(room.background)) photo.src = mediaPath(room.background);
  photo.alt = room.alt;
  $('scene-title').textContent = room.label;
  roomAtmosphere?.setRoom(state.room);
  $('room-caption').textContent = sceneLine[state.room];
  $('room-nav').replaceChildren(...roomOrder.map((id) => {
    const item = button(manifest.rooms[id].label, () => {
      state.room = id;
      renderRoom();
      refreshCase();
      syncAudio();
      syncMotion();
      save();
      $('scene-title').focus();
    });
    if (id === state.room) item.setAttribute('aria-current', 'location');
    return item;
  }));
  const hotspots = room.hotspots.filter((spot) => spot.id === 'locker-q3'
    || visibleExhibits(spot).length || spot.id === 'hatch-terminal');
  $('hotspots').replaceChildren(...hotspots.map((spot) => {
    const known = visibleExhibits(spot).some((entry) => state.discovered.includes(entry.id));
    const marker = button(known ? '✓' : '+', () => {
      roomAtmosphere?.triggerPulse(spot.x, spot.y);
      inspectSpot(spot);
    }, known ? 'hotspot inspected' : 'hotspot');
    marker.title = spot.label;
    marker.setAttribute('aria-label', 'Inspect ' + spot.label);
    marker.tabIndex = -1;
    marker.dataset.hotspot = spot.id;
    marker.style.left = spot.x * 100 + '%';
    marker.style.top = spot.y * 100 + '%';
    return marker;
  }));
  $('inspect-list').replaceChildren(...hotspots.map((spot) => {
    const item = button(spot.label, () => inspectSpot(spot));
    item.dataset.hotspot = spot.id;
    return item;
  }));
}

const sceneLine = {
  gallery: 'The display cradle is empty.',
  dispatch: 'Check the station records and interview the crew.',
  'carol-hall': 'The rehearsal left props, cues and a recording.',
  'service-passage': 'Trace the trolley through the staff corridor.',
  engineering: 'Compare samples, diagrams and test records.',
  quarantine: 'Check the intake records against the lockers.'
};

function readyPuzzles() {
  return puzzles.filter((puzzle) => puzzle.requires.every((id) => state.discovered.includes(id)));
}

function refreshCase() {
  $('exhibit-count').textContent = state.discovered.length;
  $('lead-count').textContent = readyPuzzles().filter((p) => !state.solutions.includes(p.id)).length;
  const core = puzzles.filter((puzzle) => !puzzle.optional);
  const confirmed = core.filter((puzzle) => state.solutions.includes(puzzle.id)).length;
  $('progress').max = core.length;
  $('progress').value = confirmed;
  $('progress-label').textContent = confirmed + ' of ' + core.length + ' main leads confirmed';
  $('flight-status').textContent = state.retestRequested ? 'Engineering retest requested' :
    state.verdict ? 'Beacon recovered · retest needed' : 'Departure on hold';
  $('verdict').textContent = state.verdict ? 'Review case outcome' : 'Open case board';
  $('next-lead').textContent = state.verdict
    ? 'Dispatch has your verdict. The next action is an engineering retest.'
    : readyPuzzles().some((p) => !state.solutions.includes(p.id))
      ? 'You have records ready to compare.'
      : 'Search for records in different rooms, then compare your clues.';
}

function syncMotion() {
  const on = state.motionEnabled ?? !motionPreference.matches;
  $('motion-toggle').hidden = !roomAtmosphere;
  $('motion-toggle').setAttribute('aria-pressed', String(on));
  roomAtmosphere?.setReducedMotion(!on);
}

motionPreference.addEventListener('change', syncMotion);
$('motion-toggle').addEventListener('click', () => {
  state.motionEnabled = !(state.motionEnabled ?? !motionPreference.matches);
  syncMotion();
  save();
});

function syncAudio() {
  $('sound').setAttribute('aria-pressed', String(state.sound));
  $('sound').textContent = state.sound ? 'Ambience on' : 'Ambience off';
  if (state.sound && manifest.rooms[state.room].ambientAudio) wind.play().catch(() => {});
  else wind.pause();
}

$('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (tutorialOpen) {
    tutorialOpen = false;
    state.tutorialSeen = true;
    save();
  }
  pauseExhibitAudio();
  body.replaceChildren();
  renderRoom();
  const replacement = previousHotspot && [...$('inspect-list').children]
    .find((item) => item.dataset.hotspot === previousHotspot);
  if (previousFocus?.isConnected) previousFocus.focus();
  else if (replacement) replacement.focus();
  else $('scene-title').focus();
});
$('tutorial-button').addEventListener('click', () => showTutorial());
$('briefing-button').addEventListener('click', () => openExhibit(manifest.openingExhibit));
$('floor-plan').addEventListener('click', () => openExhibit('station-map'));
$('notebook').addEventListener('click', showNotebook);
$('compare').addEventListener('click', showComparisons);
$('timeline').addEventListener('click', showTimeline);
$('verdict').addEventListener('click', showVerdict);
$('ask-hint').addEventListener('click', showHint);
$('sound').addEventListener('click', () => { state.sound = !state.sound; syncAudio(); save(); });
$('restart').addEventListener('click', () => {
  showDialog('Restart the investigation?', fragment(
    el('p', 'This clears this browser’s discoveries and notes for the case.'),
    button('Start a new case', () => {
      state = newCase();
      save();
      renderRoom();
      refreshCase();
      syncAudio();
      syncMotion();
      showTutorial(true);
    }, 'primary'),
    button('Keep this case', () => dialog.close())
  ));
});

renderRoom();
refreshCase();
syncAudio();

syncMotion();
if (!state.tutorialSeen && !state.discovered.length && !state.verdict
  && state.room === manifest.startRoom && !state.notes) showTutorial(true);

})();
