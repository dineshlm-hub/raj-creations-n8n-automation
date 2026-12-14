// Raj Creation app (installed from Chrome or Safari): works offline.
// build.py fills in VERSION, CORE (pages, scripts, fonts, data) and PHOTOS (catalogue photos at phone size).
//
// - Pages and data (catalogue, rates, the Google Sheet prices): from the internet when there is a connection, saved
//   every time; without internet the last saved copy is used (the page then says it is offline).
// - Scripts, fonts and photos have a version in their link (?v=…), so a saved copy is always the right one.
// - The installed app saves all catalogue photos once in the background (about 11 MB); a website visitor only keeps
//   the photos they looked at. Big zoom photos are saved when opened.
// The secret rate-list link is never written in this file (anyone can read it): that page is saved once it is opened.
const VERSION = "8ac0ff82";
const CORE = ["/", "/clutchers/", "/scrunchies/", "/tie-bow/", "/offline.html", "/data/catalogue.json", "/assets/app.js?v=569541bb", "/assets/i18n.js?v=2eaa369d", "/assets/logo-mark.webp?v=650dd55d", "/assets/fonts/inter-latin.woff2?v=260c81a4", "/assets/fonts/inter-rupee.woff2?v=ac6327ed", "/assets/fonts/playfair-latin.woff2?v=ef05b30d", "/manifest.webmanifest?v=42958011", "/assets/apple-touch-icon.png?v=63aeebfe", "/assets/nav-clutchers.webp?v=e05bddb3", "/assets/nav-scrunchies.webp?v=1f72dd1e", "/assets/nav-tie-bow.webp?v=b726b265"];
const PHOTOS = ["/img/clutchers/x-ch-01-s.webp?v=c3117c48", "/img/clutchers/x-ch-01-t.webp?v=7bc54eaf", "/img/clutchers/1-s.webp?v=e42a0df7", "/img/clutchers/1-t.webp?v=3c4a6bf4", "/img/clutchers/2-s.webp?v=35061356", "/img/clutchers/2-t.webp?v=a9f4b743", "/img/clutchers/3-s.webp?v=6f1ef064", "/img/clutchers/3-t.webp?v=b8522ac6", "/img/clutchers/x-tesla-300-s.webp?v=cbcdc9b6", "/img/clutchers/x-tesla-300-t.webp?v=8b12ac8b", "/img/clutchers/4-s.webp?v=bb234b43", "/img/clutchers/4-t.webp?v=1d1bbf5c", "/img/clutchers/5-s.webp?v=62e73419", "/img/clutchers/5-t.webp?v=e80a903a", "/img/clutchers/6-s.webp?v=61194b93", "/img/clutchers/6-t.webp?v=20835e43", "/img/clutchers/7-s.webp?v=b64163a6", "/img/clutchers/7-t.webp?v=17458a2f", "/img/clutchers/8-s.webp?v=d7e1000f", "/img/clutchers/8-t.webp?v=24bb8f11", "/img/clutchers/9-s.webp?v=2b27ebdb", "/img/clutchers/9-t.webp?v=050a86ef", "/img/clutchers/10-s.webp?v=3c2e96d1", "/img/clutchers/10-t.webp?v=f25b87f6", "/img/clutchers/11-s.webp?v=94e8cd94", "/img/clutchers/11-t.webp?v=96aee8e2", "/img/clutchers/12-s.webp?v=5e5382cc", "/img/clutchers/12-t.webp?v=2e1d244a", "/img/clutchers/x-tesla-710-s.webp?v=bfa40d28", "/img/clutchers/x-tesla-710-t.webp?v=ad7a6c14", "/img/clutchers/13-s.webp?v=117f9b6b", "/img/clutchers/13-t.webp?v=9b6073e2", "/img/clutchers/14-s.webp?v=3a0272e8", "/img/clutchers/14-t.webp?v=8ada87c4", "/img/clutchers/15-s.webp?v=96d0145f", "/img/clutchers/15-t.webp?v=c8510738", "/img/clutchers/16-s.webp?v=6f3d6d20", "/img/clutchers/16-t.webp?v=f9369687", "/img/clutchers/17-s.webp?v=d5bde95e", "/img/clutchers/17-t.webp?v=92dc2330", "/img/clutchers/18-s.webp?v=d80b3d25", "/img/clutchers/18-t.webp?v=479cc847", "/img/clutchers/19-s.webp?v=1d0f3fb6", "/img/clutchers/19-t.webp?v=baf005cc", "/img/clutchers/20-s.webp?v=5831079a", "/img/clutchers/20-t.webp?v=f2a5afd3", "/img/clutchers/21-s.webp?v=81f565d4", "/img/clutchers/21-t.webp?v=3ef831ab", "/img/clutchers/22-s.webp?v=afca7142", "/img/clutchers/22-t.webp?v=d0025527", "/img/clutchers/23-s.webp?v=c4c5bd6f", "/img/clutchers/23-t.webp?v=71047c96", "/img/clutchers/24-s.webp?v=827a93de", "/img/clutchers/24-t.webp?v=b78f83d0", "/img/clutchers/25-s.webp?v=931e6583", "/img/clutchers/25-t.webp?v=befe9f0b", "/img/clutchers/26-s.webp?v=f33c082d", "/img/clutchers/26-t.webp?v=41799016", "/img/clutchers/27-s.webp?v=1045c083", "/img/clutchers/27-t.webp?v=63022601", "/img/clutchers/x-ch-50-s.webp?v=edc6314f", "/img/clutchers/x-ch-50-t.webp?v=137c754e", "/img/clutchers/x-tesla-723-s.webp?v=37930845", "/img/clutchers/x-tesla-723-t.webp?v=f985edd0", "/img/scrunchies/1-s.webp?v=1a98ec3f", "/img/scrunchies/1-t.webp?v=4e68f19b", "/img/scrunchies/2-s.webp?v=efdd40c6", "/img/scrunchies/2-t.webp?v=c14fc595", "/img/scrunchies/3-s.webp?v=a9a27b5e", "/img/scrunchies/3-t.webp?v=8e4d2586", "/img/scrunchies/x-903-s.webp?v=333afd25", "/img/scrunchies/x-903-t.webp?v=6beaade1", "/img/scrunchies/4-s.webp?v=a357b7e5", "/img/scrunchies/4-t.webp?v=36d533c5", "/img/scrunchies/5-s.webp?v=6612bd74", "/img/scrunchies/5-t.webp?v=dccd1620", "/img/scrunchies/x-931-s.webp?v=6dc3aa84", "/img/scrunchies/x-931-t.webp?v=5f2ccd67", "/img/scrunchies/6-s.webp?v=a7626642", "/img/scrunchies/6-t.webp?v=4ec51e00", "/img/scrunchies/7-s.webp?v=72bbb376", "/img/scrunchies/7-t.webp?v=49bce21f", "/img/scrunchies/x-980-s.webp?v=c9b08bcd", "/img/scrunchies/x-980-t.webp?v=f54a25e6", "/img/scrunchies/8-s.webp?v=a7821705", "/img/scrunchies/8-t.webp?v=1e74a7c8", "/img/scrunchies/x-986-s.webp?v=b6436949", "/img/scrunchies/x-986-t.webp?v=234335d9", "/img/scrunchies/9-s.webp?v=5cfc46e2", "/img/scrunchies/9-t.webp?v=562a64e6", "/img/scrunchies/x-952-s.webp?v=9094ec45", "/img/scrunchies/x-952-t.webp?v=a91c345c", "/img/scrunchies/10-s.webp?v=28524869", "/img/scrunchies/10-t.webp?v=afc09e7b", "/img/scrunchies/11-s.webp?v=4d5c2e4d", "/img/scrunchies/11-t.webp?v=60429252", "/img/scrunchies/12-s.webp?v=b1d857ee", "/img/scrunchies/12-t.webp?v=0bbaf4cd", "/img/scrunchies/13-s.webp?v=70521406", "/img/scrunchies/13-t.webp?v=e35b5fd5", "/img/scrunchies/14-s.webp?v=906492d8", "/img/scrunchies/14-t.webp?v=38ac649d", "/img/scrunchies/15-s.webp?v=3c7f86b6", "/img/scrunchies/15-t.webp?v=3d4c8759", "/img/scrunchies/16-s.webp?v=874e8367", "/img/scrunchies/16-t.webp?v=1099b6f8", "/img/scrunchies/17-s.webp?v=5a9919e7", "/img/scrunchies/17-t.webp?v=d7603423", "/img/scrunchies/x-rt-618-s.webp?v=7d334351", "/img/scrunchies/x-rt-618-t.webp?v=b67d1955", "/img/scrunchies/18-s.webp?v=b64cefb1", "/img/scrunchies/18-t.webp?v=6d26cca5", "/img/scrunchies/x-rt-619-s.webp?v=ad5c7017", "/img/scrunchies/x-rt-619-t.webp?v=4b43b36c", "/img/scrunchies/19-s.webp?v=1bf13a19", "/img/scrunchies/19-t.webp?v=7a5d9867", "/img/scrunchies/20-s.webp?v=6268f7d8", "/img/scrunchies/20-t.webp?v=c3efd543", "/img/scrunchies/21-s.webp?v=7f15c6b1", "/img/scrunchies/21-t.webp?v=135804d3", "/img/scrunchies/22-s.webp?v=34ce02f0", "/img/scrunchies/22-t.webp?v=025ececa", "/img/scrunchies/x-sumo-rinkle-s.webp?v=c82ef0cc", "/img/scrunchies/x-sumo-rinkle-t.webp?v=8c681197", "/img/scrunchies/23-s.webp?v=f134af44", "/img/scrunchies/23-t.webp?v=9d3ea322", "/img/scrunchies/24-s.webp?v=d43ec30e", "/img/scrunchies/24-t.webp?v=24b07941", "/img/scrunchies/25-s.webp?v=09376967", "/img/scrunchies/25-t.webp?v=de5a992a", "/img/scrunchies/26-s.webp?v=686f8614", "/img/scrunchies/26-t.webp?v=dc4e5836", "/img/scrunchies/x-j-j-jumbo-s.webp?v=97e2f305", "/img/scrunchies/x-j-j-jumbo-t.webp?v=867010f0", "/img/scrunchies/27-s.webp?v=9fa51cca", "/img/scrunchies/27-t.webp?v=76c7a51e", "/img/scrunchies/28-s.webp?v=21e0ff53", "/img/scrunchies/28-t.webp?v=765e749b", "/img/scrunchies/29-s.webp?v=add9969c", "/img/scrunchies/29-t.webp?v=032fe042", "/img/scrunchies/x-300-s.webp?v=2aa8add6", "/img/scrunchies/x-300-t.webp?v=ce6bc8be", "/img/scrunchies/30-s.webp?v=9aeb899a", "/img/scrunchies/30-t.webp?v=b423191d", "/img/scrunchies/x-959-s.webp?v=c11088fb", "/img/scrunchies/x-959-t.webp?v=906fb2bb", "/img/scrunchies/31-s.webp?v=3c86c180", "/img/scrunchies/31-t.webp?v=ea69ff25", "/img/scrunchies/32-s.webp?v=14329a73", "/img/scrunchies/32-t.webp?v=92dbda1a", "/img/scrunchies/33-s.webp?v=854e67c7", "/img/scrunchies/33-t.webp?v=35c214b4", "/img/scrunchies/34-s.webp?v=aff198ed", "/img/scrunchies/34-t.webp?v=8ae17605", "/img/scrunchies/35-s.webp?v=daab07e5", "/img/scrunchies/35-t.webp?v=7468cfd2", "/img/scrunchies/36-s.webp?v=88de89f9", "/img/scrunchies/36-t.webp?v=bca8c7a7", "/img/scrunchies/37-s.webp?v=c6373d47", "/img/scrunchies/37-t.webp?v=2a6980d5", "/img/scrunchies/38-s.webp?v=2a253990", "/img/scrunchies/38-t.webp?v=511ddce2", "/img/scrunchies/39-s.webp?v=6bbeac84", "/img/scrunchies/39-t.webp?v=3fb393d9", "/img/scrunchies/40-s.webp?v=31a08976", "/img/scrunchies/40-t.webp?v=7f16e1d1", "/img/scrunchies/41-s.webp?v=c3a6c01a", "/img/scrunchies/41-t.webp?v=32544c13", "/img/scrunchies/42-s.webp?v=d2d0c5eb", "/img/scrunchies/42-t.webp?v=ae00c2fe", "/img/scrunchies/43-s.webp?v=674292c8", "/img/scrunchies/43-t.webp?v=ffb7e4f3", "/img/scrunchies/44-s.webp?v=692a201d", "/img/scrunchies/44-t.webp?v=f47a7087", "/img/scrunchies/45-s.webp?v=fadac083", "/img/scrunchies/45-t.webp?v=e08a4f92", "/img/scrunchies/x-rj-1002-s.webp?v=91f57cd2", "/img/scrunchies/x-rj-1002-t.webp?v=6f462049", "/img/scrunchies/46-s.webp?v=6064e4f6", "/img/scrunchies/46-t.webp?v=4d615091", "/img/scrunchies/47-s.webp?v=bda06c2c", "/img/scrunchies/47-t.webp?v=0d42beb5", "/img/scrunchies/48-s.webp?v=eed777a1", "/img/scrunchies/48-t.webp?v=d4105cab", "/img/scrunchies/49-s.webp?v=0d3c91fe", "/img/scrunchies/49-t.webp?v=87372794", "/img/scrunchies/x-400-s.webp?v=6264a928", "/img/scrunchies/x-400-t.webp?v=d8059a6b", "/img/scrunchies/50-s.webp?v=eb2bd9c0", "/img/scrunchies/50-t.webp?v=c5c24e8f", "/img/scrunchies/51-s.webp?v=db749a48", "/img/scrunchies/51-t.webp?v=07912f89", "/img/scrunchies/52-s.webp?v=6e6e7fed", "/img/scrunchies/52-t.webp?v=3caf9a4b", "/img/scrunchies/53-s.webp?v=2c6937c7", "/img/scrunchies/53-t.webp?v=c19e52c4", "/img/scrunchies/54-s.webp?v=4f80d19b", "/img/scrunchies/54-t.webp?v=70562607", "/img/scrunchies/55-s.webp?v=8db39026", "/img/scrunchies/55-t.webp?v=9059a66c", "/img/scrunchies/56-s.webp?v=a2e19635", "/img/scrunchies/56-t.webp?v=c2526a53", "/img/scrunchies/57-s.webp?v=2459961c", "/img/scrunchies/57-t.webp?v=8fe3a243", "/img/scrunchies/58-s.webp?v=9728729f", "/img/scrunchies/58-t.webp?v=319633ee", "/img/scrunchies/x-1105-s.webp?v=99776dd2", "/img/scrunchies/x-1105-t.webp?v=e96be15a", "/img/scrunchies/x-1111-s.webp?v=80d71c19", "/img/scrunchies/x-1111-t.webp?v=ac1e18b4", "/img/scrunchies/x-1111-2-s.webp?v=060ea8ea", "/img/scrunchies/x-1111-2-t.webp?v=1499ada7", "/img/scrunchies/x-1125-s.webp?v=4bfa1433", "/img/scrunchies/x-1125-t.webp?v=35f47752", "/img/scrunchies/x-1126-s.webp?v=399a1292", "/img/scrunchies/x-1126-t.webp?v=7afef3d1", "/img/scrunchies/x-1127-s.webp?v=9288d657", "/img/scrunchies/x-1127-t.webp?v=fd243890", "/img/scrunchies/x-340-s.webp?v=06376f6b", "/img/scrunchies/x-340-t.webp?v=bab0572a", "/img/scrunchies/x-403-s.webp?v=52ad36db", "/img/scrunchies/x-403-t.webp?v=ba13fe62", "/img/scrunchies/x-410-s.webp?v=dead7d58", "/img/scrunchies/x-410-t.webp?v=b489a046", "/img/scrunchies/x-411-s.webp?v=0b4b3892", "/img/scrunchies/x-411-t.webp?v=2cc1775c", "/img/scrunchies/x-413-s.webp?v=bd590c59", "/img/scrunchies/x-413-t.webp?v=d5edaba1", "/img/scrunchies/x-414-s.webp?v=a5b17977", "/img/scrunchies/x-414-t.webp?v=eaa965ca", "/img/scrunchies/x-415-s.webp?v=899ba7d3", "/img/scrunchies/x-415-t.webp?v=736718ed", "/img/scrunchies/x-417-s.webp?v=1a8e4252", "/img/scrunchies/x-417-t.webp?v=1b966c90", "/img/scrunchies/x-418-s.webp?v=de45c71f", "/img/scrunchies/x-418-t.webp?v=a27715ef", "/img/scrunchies/x-421-s.webp?v=21afee7d", "/img/scrunchies/x-421-t.webp?v=e7d46559", "/img/scrunchies/x-435-s.webp?v=698d0ab6", "/img/scrunchies/x-435-t.webp?v=6ee1e191", "/img/scrunchies/x-436-s.webp?v=dfac7576", "/img/scrunchies/x-436-t.webp?v=1d18fdee", "/img/scrunchies/x-439-s.webp?v=1227998c", "/img/scrunchies/x-439-t.webp?v=b68ba7f5", "/img/scrunchies/x-440-s.webp?v=8e8c2554", "/img/scrunchies/x-440-t.webp?v=9ff69d28", "/img/scrunchies/x-845-s.webp?v=169deea2", "/img/scrunchies/x-845-t.webp?v=d9ef6a12", "/img/scrunchies/x-902-s.webp?v=6571052a", "/img/scrunchies/x-902-t.webp?v=79705474", "/img/scrunchies/x-914-s.webp?v=247fe59c", "/img/scrunchies/x-914-t.webp?v=ef52c271", "/img/scrunchies/x-915-s.webp?v=003dbafa", "/img/scrunchies/x-915-t.webp?v=4dbc9bca", "/img/scrunchies/x-924-s.webp?v=dd21a5c4", "/img/scrunchies/x-924-t.webp?v=532f55f9", "/img/scrunchies/x-930-s.webp?v=86d54697", "/img/scrunchies/x-930-t.webp?v=0b223fc6", "/img/scrunchies/x-935-s.webp?v=f6140da1", "/img/scrunchies/x-935-t.webp?v=035cda62", "/img/scrunchies/x-947-s.webp?v=008e4e5f", "/img/scrunchies/x-947-t.webp?v=ae5c6bfa", "/img/scrunchies/x-970-s.webp?v=bd8726aa", "/img/scrunchies/x-970-t.webp?v=99510abb", "/img/scrunchies/x-977-s.webp?v=32f5de47", "/img/scrunchies/x-977-t.webp?v=432cdf7a", "/img/scrunchies/x-989-s.webp?v=20a82deb", "/img/scrunchies/x-989-t.webp?v=50913c8d", "/img/scrunchies/x-990-s.webp?v=d14aed52", "/img/scrunchies/x-990-t.webp?v=b40717ba", "/img/scrunchies/x-rt-616-s.webp?v=631e54ed", "/img/scrunchies/x-rt-616-t.webp?v=5583bbff", "/img/scrunchies/x-rj-1009-s.webp?v=8eb2e8c7", "/img/scrunchies/x-rj-1009-t.webp?v=0f523407", "/img/scrunchies/x-rj-1011-s.webp?v=9ae65754", "/img/scrunchies/x-rj-1011-t.webp?v=3a777d58", "/img/scrunchies/x-rt-606-s.webp?v=a4ca14fc", "/img/scrunchies/x-rt-606-t.webp?v=f57914e3", "/img/scrunchies/x-rt-608-s.webp?v=61e3873c", "/img/scrunchies/x-rt-608-t.webp?v=2ffb0b9a", "/img/scrunchies/x-rt-608-2-s.webp?v=341811a0", "/img/scrunchies/x-rt-608-2-t.webp?v=870f9911", "/img/scrunchies/x-rt-608-3-s.webp?v=9b4a21ec", "/img/scrunchies/x-rt-608-3-t.webp?v=1496e9fa", "/img/scrunchies/x-rt-608-4-s.webp?v=a190c500", "/img/scrunchies/x-rt-608-4-t.webp?v=a68bb982", "/img/scrunchies/x-rt-608-5-s.webp?v=b3310d81", "/img/scrunchies/x-rt-608-5-t.webp?v=5d2b01f4", "/img/scrunchies/x-rt-610-s.webp?v=0725c7fb", "/img/scrunchies/x-rt-610-t.webp?v=c2186a50", "/img/scrunchies/x-rt-610-2-s.webp?v=f9f69816", "/img/scrunchies/x-rt-610-2-t.webp?v=c8111067", "/img/scrunchies/x-rt-620-s.webp?v=1c92d6b6", "/img/scrunchies/x-rt-620-t.webp?v=258b2716", "/img/tie-bow/1-s.webp?v=102ee18f", "/img/tie-bow/1-t.webp?v=e8bd61fb", "/img/tie-bow/x-rc-259-s.webp?v=eab4f659", "/img/tie-bow/x-rc-259-t.webp?v=e20a82b8", "/img/tie-bow/2-s.webp?v=ffd2da84", "/img/tie-bow/2-t.webp?v=317a18ce", "/img/tie-bow/x-rc-278-s.webp?v=aa68f7c4", "/img/tie-bow/x-rc-278-t.webp?v=ad29ddb9", "/img/tie-bow/3-s.webp?v=667022c9", "/img/tie-bow/3-t.webp?v=6cbfa9fd", "/img/tie-bow/x-rc-307-s.webp?v=e7a452b0", "/img/tie-bow/x-rc-307-t.webp?v=83a400c4", "/img/tie-bow/4-s.webp?v=28440dad", "/img/tie-bow/4-t.webp?v=473fd3c9", "/img/tie-bow/5-s.webp?v=210342c7", "/img/tie-bow/5-t.webp?v=9720e6bc", "/img/tie-bow/x-rc-267-s.webp?v=5ca9b28e", "/img/tie-bow/x-rc-267-t.webp?v=43b1dff7", "/img/tie-bow/6-s.webp?v=42305144", "/img/tie-bow/6-t.webp?v=e03b523d", "/img/tie-bow/x-rc-253-s.webp?v=7ffb2637", "/img/tie-bow/x-rc-253-t.webp?v=6e7feda4", "/img/tie-bow/7-s.webp?v=d1f95ced", "/img/tie-bow/7-t.webp?v=39eaa084", "/img/tie-bow/x-rc-271-s.webp?v=095b2cb1", "/img/tie-bow/x-rc-271-t.webp?v=34f8e89f", "/img/tie-bow/8-s.webp?v=55ff2345", "/img/tie-bow/8-t.webp?v=064e81e7", "/img/tie-bow/x-rc-274-s.webp?v=07f9a656", "/img/tie-bow/x-rc-274-t.webp?v=65a63f05", "/img/tie-bow/9-s.webp?v=75b4f229", "/img/tie-bow/9-t.webp?v=04a7e84c", "/img/tie-bow/10-s.webp?v=c242e1b7", "/img/tie-bow/10-t.webp?v=c4141361", "/img/tie-bow/x-rc-275-s.webp?v=a7ba3bc7", "/img/tie-bow/x-rc-275-t.webp?v=3cb6e603", "/img/tie-bow/11-s.webp?v=4e5f90d5", "/img/tie-bow/11-t.webp?v=117dd914", "/img/tie-bow/x-rc-503-s.webp?v=a2e87136", "/img/tie-bow/x-rc-503-t.webp?v=f34b2f93", "/img/tie-bow/12-s.webp?v=858c8324", "/img/tie-bow/12-t.webp?v=6187f529", "/img/tie-bow/x-rc-504-s.webp?v=9e152822", "/img/tie-bow/x-rc-504-t.webp?v=dc0d8e6e", "/img/tie-bow/13-s.webp?v=5ef97fa1", "/img/tie-bow/13-t.webp?v=19104ec3", "/img/tie-bow/14-s.webp?v=cb0959d2", "/img/tie-bow/14-t.webp?v=8b6f4bc4", "/img/tie-bow/15-s.webp?v=79de93d2", "/img/tie-bow/15-t.webp?v=f8a8eaba", "/img/tie-bow/x-rc-266-s.webp?v=90426229", "/img/tie-bow/x-rc-266-t.webp?v=d79c5ed4", "/img/tie-bow/16-s.webp?v=4a4a9d21", "/img/tie-bow/16-t.webp?v=1a898488", "/img/tie-bow/x-rc-262-s.webp?v=9cf57540", "/img/tie-bow/x-rc-262-t.webp?v=33b0eac4", "/img/tie-bow/x-rc-262-2-s.webp?v=6cdcb4a0", "/img/tie-bow/x-rc-262-2-t.webp?v=0a8d7e6e", "/img/tie-bow/17-s.webp?v=7606c243", "/img/tie-bow/17-t.webp?v=d0ba318b", "/img/tie-bow/x-rc-265-s.webp?v=fd035d52", "/img/tie-bow/x-rc-265-t.webp?v=6f366281", "/img/tie-bow/18-s.webp?v=340e9697", "/img/tie-bow/18-t.webp?v=931ca760", "/img/tie-bow/19-s.webp?v=69231ab9", "/img/tie-bow/19-t.webp?v=70372713", "/img/tie-bow/x-rc-264-s.webp?v=50faf743", "/img/tie-bow/x-rc-264-t.webp?v=0a38e767", "/img/tie-bow/20-s.webp?v=14c75acd", "/img/tie-bow/20-t.webp?v=c0822ee9", "/img/tie-bow/x-rc-312-s.webp?v=a1800b70", "/img/tie-bow/x-rc-312-t.webp?v=49e207bc", "/img/tie-bow/x-rc-506-s.webp?v=5cf2eca5", "/img/tie-bow/x-rc-506-t.webp?v=01bfcb6b", "/img/tie-bow/x-rc-507-s.webp?v=d72d7325", "/img/tie-bow/x-rc-507-t.webp?v=453784ad", "/img/tie-bow/x-rc-508-s.webp?v=6ffd74b4", "/img/tie-bow/x-rc-508-t.webp?v=3700b7bb", "/img/tie-bow/x-rc-509-s.webp?v=f7a4e7a0", "/img/tie-bow/x-rc-509-t.webp?v=af882592", "/img/tie-bow/x-rc-514-s.webp?v=ce852153", "/img/tie-bow/x-rc-514-t.webp?v=d08bdaab"];
const PAGES = 'rc-pages';             // pages and data, newest copy
const STATIC = 'rc-static';           // versioned files (scripts, fonts, photos)
const CORE_CACHE = 'rc-core-' + VERSION;
const OFFLINE = '/offline.html';
const STATIC_MAX = 900;               // about two sets of photos; the oldest are dropped first
const SHEET = /^https:\/\/docs\.google\.com\/spreadsheets\//;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE_CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rc-') && ![PAGES, STATIC, CORE_CACHE].includes(k)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// The installed app asks for every catalogue photo once per version (a few at a time, skipping ones already saved).
self.addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'save-all') return;
  const job = (async () => {
    const meta = await caches.open(CORE_CACHE);
    if (await meta.match('/__photos-saved')) return;
    const c = await caches.open(STATIC);
    for (let i = 0; i < PHOTOS.length; i += 6) {
      await Promise.all(PHOTOS.slice(i, i + 6).map(async (u) => {
        if (await c.match(u)) return;
        try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch { /* offline again: try next time */ }
      }));
    }
    const missing = (await Promise.all(PHOTOS.map((u) => c.match(u)))).filter((r) => !r).length;
    if (!missing) await meta.put('/__photos-saved', new Response('1'));
    trim();
  })();
  if (e.waitUntil) e.waitUntil(job); // older Safari: no waitUntil here, the download still runs (and resumes next time)
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                               // orders and logins always go to the internet
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') return e.respondWith(page(req));
    if (url.searchParams.has('v')) return e.respondWith(versioned(req));
    return e.respondWith(fresh(req));                             // data/*.json, rates.json, manifest …
  }
  if (SHEET.test(req.url)) return e.respondWith(fresh(req));     // live prices from the Google Sheet
});

// Pages: internet first (wait at most 4 s when a saved copy exists), then the saved copy, then the offline page.
async function page(req) {
  const cache = await caches.open(PAGES);
  const saved = (await cache.match(req, { ignoreSearch: true })) || (await caches.match(req, { ignoreSearch: true }));
  const net = fetch(req).then((r) => { if (r.ok) cache.put(new URL(req.url).pathname, r.clone()); return r; });
  net.catch(() => {}); // answered from the saved copy: a late failure is fine
  try {
    return saved ? await Promise.race([net, timeout(4000)]) : await net;
  } catch {
    return saved || (await caches.match(OFFLINE)) || Response.error();
  }
}

// Data: internet first, saved copy when offline.
async function fresh(req) {
  const cache = await caches.open(PAGES);
  try {
    const r = await fetch(req);
    if (r.ok) cache.put(req, r.clone());
    return r;
  } catch {
    const saved = (await cache.match(req)) || (await caches.match(req));
    if (saved) return saved;
    throw new Error('offline');
  }
}

// Versioned files never change: saved copy first.
async function versioned(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) {
    const c = await caches.open(STATIC);
    c.put(req, r.clone()).then(trim);
  }
  return r;
}

const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms));

let trimming = false;
async function trim() {
  if (trimming) return;
  trimming = true;
  try {
    const c = await caches.open(STATIC);
    const keys = await c.keys();
    for (const k of keys.slice(0, Math.max(0, keys.length - STATIC_MAX))) await c.delete(k);
  } finally { trimming = false; }
}
