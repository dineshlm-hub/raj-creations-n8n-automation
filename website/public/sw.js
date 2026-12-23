// Raj Creation app (installed from Chrome or Safari): works offline.
// build.py fills in VERSION, CORE (pages, scripts, fonts, data) and PHOTOS (catalogue photos at phone size).
//
// - Pages and data (catalogue, rates, the Google Sheet prices): from the internet when there is a connection, saved
//   every time; without internet the last saved copy is used (the page then says it is offline).
// - Scripts, fonts and photos have a version in their link (?v=…), so a saved copy is always the right one.
// - The installed app saves all catalogue photos once in the background (about 11 MB); a website visitor only keeps
//   the photos they looked at. Big zoom photos are saved when opened.
// The secret rate-list link is never written in this file (anyone can read it): that page is saved once it is opened.
const VERSION = "e665698e";
const CORE = ["/", "/clutchers/", "/scrunchies/", "/tie-bow/", "/offline.html", "/data/catalogue.json", "/assets/app.js?v=3202244f", "/assets/i18n.js?v=6bb8ba03", "/assets/logo-mark.webp?v=650dd55d", "/assets/fonts/inter-latin.woff2?v=260c81a4", "/assets/fonts/inter-rupee.woff2?v=ac6327ed", "/assets/fonts/playfair-latin.woff2?v=ef05b30d", "/manifest.webmanifest?v=42958011", "/assets/apple-touch-icon.png?v=63aeebfe", "/assets/nav-clutchers.webp?v=9c46ce89", "/assets/nav-scrunchies.webp?v=da7b013f", "/assets/nav-tie-bow.webp?v=04021bfe"];
const PHOTOS = ["/img/clutchers/x-ch-01-s.webp?v=d9e215c9", "/img/clutchers/x-ch-01-t.webp?v=01fff2ce", "/img/clutchers/1-s.webp?v=f2c38ed1", "/img/clutchers/1-t.webp?v=72e9365e", "/img/clutchers/2-s.webp?v=b0a6d429", "/img/clutchers/2-t.webp?v=46a576ff", "/img/clutchers/3-s.webp?v=1d9f0a7e", "/img/clutchers/3-t.webp?v=238a648a", "/img/clutchers/x-tesla-300-s.webp?v=b61edcae", "/img/clutchers/x-tesla-300-t.webp?v=7ccdebad", "/img/clutchers/4-s.webp?v=fa3061c9", "/img/clutchers/4-t.webp?v=e499d912", "/img/clutchers/5-s.webp?v=759c7138", "/img/clutchers/5-t.webp?v=4668a7eb", "/img/clutchers/6-s.webp?v=6f931129", "/img/clutchers/6-t.webp?v=8c87b305", "/img/clutchers/7-s.webp?v=ad0f7fc6", "/img/clutchers/7-t.webp?v=3c04aab9", "/img/clutchers/8-s.webp?v=68438348", "/img/clutchers/8-t.webp?v=8fb73647", "/img/clutchers/9-s.webp?v=357261e2", "/img/clutchers/9-t.webp?v=b50d3585", "/img/clutchers/10-s.webp?v=f5e2b5b3", "/img/clutchers/10-t.webp?v=8c90490e", "/img/clutchers/11-s.webp?v=819a6a0f", "/img/clutchers/11-t.webp?v=f2d148b5", "/img/clutchers/12-s.webp?v=3e9be8b6", "/img/clutchers/12-t.webp?v=dc8672c1", "/img/clutchers/x-tesla-710-s.webp?v=06505ed6", "/img/clutchers/x-tesla-710-t.webp?v=1e50c991", "/img/clutchers/13-s.webp?v=06e632a7", "/img/clutchers/13-t.webp?v=00fcbe52", "/img/clutchers/14-s.webp?v=062d7813", "/img/clutchers/14-t.webp?v=9465c6d9", "/img/clutchers/15-s.webp?v=68130070", "/img/clutchers/15-t.webp?v=4f3d7604", "/img/clutchers/16-s.webp?v=375daf5c", "/img/clutchers/16-t.webp?v=26d03fe1", "/img/clutchers/17-s.webp?v=e8a8ba61", "/img/clutchers/17-t.webp?v=6693168f", "/img/clutchers/18-s.webp?v=fe9c0841", "/img/clutchers/18-t.webp?v=d6c0bfbc", "/img/clutchers/19-s.webp?v=b7f2d26e", "/img/clutchers/19-t.webp?v=1b4329d6", "/img/clutchers/20-s.webp?v=2c3f440e", "/img/clutchers/20-t.webp?v=986580c3", "/img/clutchers/21-s.webp?v=9162ff46", "/img/clutchers/21-t.webp?v=899dfc70", "/img/clutchers/22-s.webp?v=7d2a67d6", "/img/clutchers/22-t.webp?v=f8480de9", "/img/clutchers/23-s.webp?v=8a3cd673", "/img/clutchers/23-t.webp?v=b1327c38", "/img/clutchers/24-s.webp?v=b80fcd74", "/img/clutchers/24-t.webp?v=4e17c6e4", "/img/clutchers/25-s.webp?v=b9c50ace", "/img/clutchers/25-t.webp?v=b3a3ef5f", "/img/clutchers/26-s.webp?v=eb19567c", "/img/clutchers/26-t.webp?v=b70ec62f", "/img/clutchers/27-s.webp?v=848db3ab", "/img/clutchers/27-t.webp?v=30fe0ec2", "/img/clutchers/x-ch-50-s.webp?v=8505e017", "/img/clutchers/x-ch-50-t.webp?v=1f760faa", "/img/clutchers/x-tesla-723-s.webp?v=49c830f8", "/img/clutchers/x-tesla-723-t.webp?v=06dd5be9", "/img/scrunchies/1-s.webp?v=b0d8c2ff", "/img/scrunchies/1-t.webp?v=a0a5eb38", "/img/scrunchies/2-s.webp?v=6c62dee3", "/img/scrunchies/2-t.webp?v=0d3cdb7e", "/img/scrunchies/3-s.webp?v=e785c54a", "/img/scrunchies/3-t.webp?v=fe3206ec", "/img/scrunchies/x-903-s.webp?v=cc6c5cf6", "/img/scrunchies/x-903-t.webp?v=7806bb45", "/img/scrunchies/4-s.webp?v=f6b723e1", "/img/scrunchies/4-t.webp?v=8c3d76f6", "/img/scrunchies/5-s.webp?v=f32fec3c", "/img/scrunchies/5-t.webp?v=af9f478d", "/img/scrunchies/x-931-s.webp?v=54fcb98c", "/img/scrunchies/x-931-t.webp?v=5ceffdf9", "/img/scrunchies/6-s.webp?v=43a071cb", "/img/scrunchies/6-t.webp?v=3a4e3f6b", "/img/scrunchies/7-s.webp?v=278b7ab0", "/img/scrunchies/7-t.webp?v=ad0873d3", "/img/scrunchies/x-980-s.webp?v=45e8789b", "/img/scrunchies/x-980-t.webp?v=fd6fcd85", "/img/scrunchies/8-s.webp?v=67565f76", "/img/scrunchies/8-t.webp?v=d53af247", "/img/scrunchies/x-986-s.webp?v=fd6afb0f", "/img/scrunchies/x-986-t.webp?v=46b73efa", "/img/scrunchies/9-s.webp?v=593a8498", "/img/scrunchies/9-t.webp?v=5f2880b3", "/img/scrunchies/x-952-s.webp?v=65676b28", "/img/scrunchies/x-952-t.webp?v=bc7f9b10", "/img/scrunchies/10-s.webp?v=58637e74", "/img/scrunchies/10-t.webp?v=64dd4d32", "/img/scrunchies/11-s.webp?v=4f952bd5", "/img/scrunchies/11-t.webp?v=6849841e", "/img/scrunchies/12-s.webp?v=aeaa8aee", "/img/scrunchies/12-t.webp?v=a3f3bc94", "/img/scrunchies/13-s.webp?v=7a25a270", "/img/scrunchies/13-t.webp?v=1f24e9f3", "/img/scrunchies/14-s.webp?v=81917e1c", "/img/scrunchies/14-t.webp?v=a4c8116e", "/img/scrunchies/15-s.webp?v=34f7bd0a", "/img/scrunchies/15-t.webp?v=3f815a9c", "/img/scrunchies/16-s.webp?v=37e2213b", "/img/scrunchies/16-t.webp?v=0090d5d2", "/img/scrunchies/17-s.webp?v=24f619ad", "/img/scrunchies/17-t.webp?v=f54e0f0f", "/img/scrunchies/x-rt-618-s.webp?v=fe7e4bef", "/img/scrunchies/x-rt-618-t.webp?v=baff3447", "/img/scrunchies/18-s.webp?v=09aea3bd", "/img/scrunchies/18-t.webp?v=88bfa13c", "/img/scrunchies/x-rt-619-s.webp?v=0c62ba0b", "/img/scrunchies/x-rt-619-t.webp?v=1cb3f86e", "/img/scrunchies/19-s.webp?v=29e0f23f", "/img/scrunchies/19-t.webp?v=2649478e", "/img/scrunchies/20-s.webp?v=9fe57488", "/img/scrunchies/20-t.webp?v=81a51c78", "/img/scrunchies/21-s.webp?v=73e044e2", "/img/scrunchies/21-t.webp?v=82cb6b72", "/img/scrunchies/22-s.webp?v=1e86d4d9", "/img/scrunchies/22-t.webp?v=5e6a76f4", "/img/scrunchies/x-sumo-rinkle-s.webp?v=050cb566", "/img/scrunchies/x-sumo-rinkle-t.webp?v=2f6b05c6", "/img/scrunchies/23-s.webp?v=f25da1a8", "/img/scrunchies/23-t.webp?v=12b9bb1c", "/img/scrunchies/24-s.webp?v=7c0fb8fb", "/img/scrunchies/24-t.webp?v=45c26358", "/img/scrunchies/25-s.webp?v=fc1ae790", "/img/scrunchies/25-t.webp?v=35c0a4e3", "/img/scrunchies/26-s.webp?v=3b08e9f4", "/img/scrunchies/26-t.webp?v=2769d56d", "/img/scrunchies/x-j-j-jumbo-s.webp?v=aa8f1d24", "/img/scrunchies/x-j-j-jumbo-t.webp?v=622bc1cf", "/img/scrunchies/27-s.webp?v=7be349b5", "/img/scrunchies/27-t.webp?v=fe193c0d", "/img/scrunchies/28-s.webp?v=21c61dfa", "/img/scrunchies/28-t.webp?v=5299dc45", "/img/scrunchies/29-s.webp?v=717c1251", "/img/scrunchies/29-t.webp?v=37793ec0", "/img/scrunchies/x-300-s.webp?v=88f9c173", "/img/scrunchies/x-300-t.webp?v=cf63f9a9", "/img/scrunchies/30-s.webp?v=4903c20a", "/img/scrunchies/30-t.webp?v=d481804b", "/img/scrunchies/x-959-s.webp?v=48253f4e", "/img/scrunchies/x-959-t.webp?v=947ed9c1", "/img/scrunchies/31-s.webp?v=1bd1871e", "/img/scrunchies/31-t.webp?v=6a467b27", "/img/scrunchies/32-s.webp?v=628dc345", "/img/scrunchies/32-t.webp?v=b0f51a03", "/img/scrunchies/33-s.webp?v=871aa40e", "/img/scrunchies/33-t.webp?v=93e182d2", "/img/scrunchies/34-s.webp?v=85a2b3a1", "/img/scrunchies/34-t.webp?v=1cf9951c", "/img/scrunchies/35-s.webp?v=50da67b6", "/img/scrunchies/35-t.webp?v=61c91822", "/img/scrunchies/36-s.webp?v=50eaf2ba", "/img/scrunchies/36-t.webp?v=a008c616", "/img/scrunchies/37-s.webp?v=5bcf4c59", "/img/scrunchies/37-t.webp?v=d7109ab3", "/img/scrunchies/38-s.webp?v=015a4148", "/img/scrunchies/38-t.webp?v=db4143b4", "/img/scrunchies/39-s.webp?v=05fcf002", "/img/scrunchies/39-t.webp?v=4e96f4ed", "/img/scrunchies/40-s.webp?v=8555de97", "/img/scrunchies/40-t.webp?v=0c061ff1", "/img/scrunchies/41-s.webp?v=19c1d261", "/img/scrunchies/41-t.webp?v=6e653e1a", "/img/scrunchies/42-s.webp?v=3d2540ed", "/img/scrunchies/42-t.webp?v=e63e3d4c", "/img/scrunchies/43-s.webp?v=32b9239e", "/img/scrunchies/43-t.webp?v=b332f8e8", "/img/scrunchies/44-s.webp?v=6dc67b4d", "/img/scrunchies/44-t.webp?v=9effea1d", "/img/scrunchies/45-s.webp?v=5f6cc991", "/img/scrunchies/45-t.webp?v=0a049cdd", "/img/scrunchies/x-rj-1002-s.webp?v=73bc1f83", "/img/scrunchies/x-rj-1002-t.webp?v=1d34e23d", "/img/scrunchies/46-s.webp?v=75f94a82", "/img/scrunchies/46-t.webp?v=6987a1a0", "/img/scrunchies/47-s.webp?v=066959fe", "/img/scrunchies/47-t.webp?v=3bf187c3", "/img/scrunchies/48-s.webp?v=6afe4a36", "/img/scrunchies/48-t.webp?v=b38cb38f", "/img/scrunchies/49-s.webp?v=de4ccab9", "/img/scrunchies/49-t.webp?v=44fb3239", "/img/scrunchies/x-400-s.webp?v=152fcb86", "/img/scrunchies/x-400-t.webp?v=f4f73d45", "/img/scrunchies/50-s.webp?v=293ad89b", "/img/scrunchies/50-t.webp?v=c60c862b", "/img/scrunchies/51-s.webp?v=9fa632bb", "/img/scrunchies/51-t.webp?v=74ef6d10", "/img/scrunchies/52-s.webp?v=912e1b10", "/img/scrunchies/52-t.webp?v=42ee8bf4", "/img/scrunchies/53-s.webp?v=0a151e97", "/img/scrunchies/53-t.webp?v=24366792", "/img/scrunchies/54-s.webp?v=58d1de0a", "/img/scrunchies/54-t.webp?v=72306d9f", "/img/scrunchies/55-s.webp?v=8606bc60", "/img/scrunchies/55-t.webp?v=c57b4214", "/img/scrunchies/56-s.webp?v=ca093091", "/img/scrunchies/56-t.webp?v=853ec5d3", "/img/scrunchies/57-s.webp?v=db712b49", "/img/scrunchies/57-t.webp?v=60d36bae", "/img/scrunchies/58-s.webp?v=45ddd609", "/img/scrunchies/58-t.webp?v=bf45ddc6", "/img/scrunchies/x-1105-s.webp?v=83817ee4", "/img/scrunchies/x-1105-t.webp?v=ab0ebc4d", "/img/scrunchies/x-1111-s.webp?v=8f68647d", "/img/scrunchies/x-1111-t.webp?v=ef62adf7", "/img/scrunchies/x-1111-2-s.webp?v=6b055671", "/img/scrunchies/x-1111-2-t.webp?v=6ed1f470", "/img/scrunchies/x-1125-s.webp?v=02cdf35e", "/img/scrunchies/x-1125-t.webp?v=be6147ae", "/img/scrunchies/x-1126-s.webp?v=8f05036e", "/img/scrunchies/x-1126-t.webp?v=d08c4f29", "/img/scrunchies/x-1127-s.webp?v=f73f152e", "/img/scrunchies/x-1127-t.webp?v=c651a281", "/img/scrunchies/x-340-s.webp?v=cb5a6a65", "/img/scrunchies/x-340-t.webp?v=f388b37f", "/img/scrunchies/x-403-s.webp?v=e584830b", "/img/scrunchies/x-403-t.webp?v=c0661ba4", "/img/scrunchies/x-410-s.webp?v=58dc11be", "/img/scrunchies/x-410-t.webp?v=9e0cd1fe", "/img/scrunchies/x-411-s.webp?v=76e8c5c6", "/img/scrunchies/x-411-t.webp?v=bfc6f215", "/img/scrunchies/x-413-s.webp?v=290804bb", "/img/scrunchies/x-413-t.webp?v=85afb05c", "/img/scrunchies/x-414-s.webp?v=5a9a0bc8", "/img/scrunchies/x-414-t.webp?v=5af07986", "/img/scrunchies/x-415-s.webp?v=17f2cc74", "/img/scrunchies/x-415-t.webp?v=e1e2bc9b", "/img/scrunchies/x-417-s.webp?v=d9677eaa", "/img/scrunchies/x-417-t.webp?v=da612129", "/img/scrunchies/x-418-s.webp?v=75df9dc5", "/img/scrunchies/x-418-t.webp?v=3e8e95f8", "/img/scrunchies/x-421-s.webp?v=fb29ca86", "/img/scrunchies/x-421-t.webp?v=b2d71a04", "/img/scrunchies/x-435-s.webp?v=5561929a", "/img/scrunchies/x-435-t.webp?v=33789858", "/img/scrunchies/x-436-s.webp?v=cdb6f0f8", "/img/scrunchies/x-436-t.webp?v=6088975f", "/img/scrunchies/x-439-s.webp?v=70e83a2d", "/img/scrunchies/x-439-t.webp?v=e08be176", "/img/scrunchies/x-440-s.webp?v=51029c2c", "/img/scrunchies/x-440-t.webp?v=735ebb03", "/img/scrunchies/x-845-s.webp?v=4a68a011", "/img/scrunchies/x-845-t.webp?v=5ab59a6d", "/img/scrunchies/x-902-s.webp?v=035ac796", "/img/scrunchies/x-902-t.webp?v=47951b5d", "/img/scrunchies/x-914-s.webp?v=bed7ea77", "/img/scrunchies/x-914-t.webp?v=fd40a715", "/img/scrunchies/x-915-s.webp?v=05169a2d", "/img/scrunchies/x-915-t.webp?v=126da025", "/img/scrunchies/x-924-s.webp?v=58955736", "/img/scrunchies/x-924-t.webp?v=e2ba65e9", "/img/scrunchies/x-930-s.webp?v=95948afd", "/img/scrunchies/x-930-t.webp?v=5bf10709", "/img/scrunchies/x-935-s.webp?v=3557ab6a", "/img/scrunchies/x-935-t.webp?v=e340c850", "/img/scrunchies/x-947-s.webp?v=bcef293d", "/img/scrunchies/x-947-t.webp?v=95487024", "/img/scrunchies/x-970-s.webp?v=db149187", "/img/scrunchies/x-970-t.webp?v=410dce43", "/img/scrunchies/x-977-s.webp?v=f08318dd", "/img/scrunchies/x-977-t.webp?v=9deee7e3", "/img/scrunchies/x-989-s.webp?v=66ce30c6", "/img/scrunchies/x-989-t.webp?v=68d5151b", "/img/scrunchies/x-990-s.webp?v=bd5dd5e1", "/img/scrunchies/x-990-t.webp?v=db6472ed", "/img/scrunchies/x-rt-616-s.webp?v=1ae22c2f", "/img/scrunchies/x-rt-616-t.webp?v=3efc58c2", "/img/scrunchies/x-rj-1009-s.webp?v=71723a4c", "/img/scrunchies/x-rj-1009-t.webp?v=ceea2e44", "/img/scrunchies/x-rj-1011-s.webp?v=f33a3723", "/img/scrunchies/x-rj-1011-t.webp?v=6de3581b", "/img/scrunchies/x-rt-606-s.webp?v=46f7c512", "/img/scrunchies/x-rt-606-t.webp?v=b5d97b61", "/img/scrunchies/x-rt-608-s.webp?v=89b0e715", "/img/scrunchies/x-rt-608-t.webp?v=d03a303a", "/img/scrunchies/x-rt-608-2-s.webp?v=7d463f95", "/img/scrunchies/x-rt-608-2-t.webp?v=84093136", "/img/scrunchies/x-rt-608-3-s.webp?v=18506945", "/img/scrunchies/x-rt-608-3-t.webp?v=06662961", "/img/scrunchies/x-rt-608-4-s.webp?v=4c05330f", "/img/scrunchies/x-rt-608-4-t.webp?v=8f82594e", "/img/scrunchies/x-rt-608-5-s.webp?v=8e8a7102", "/img/scrunchies/x-rt-608-5-t.webp?v=494e9322", "/img/scrunchies/x-rt-610-s.webp?v=cf13afec", "/img/scrunchies/x-rt-610-t.webp?v=555b9aa7", "/img/scrunchies/x-rt-610-2-s.webp?v=14de80e0", "/img/scrunchies/x-rt-610-2-t.webp?v=66cf54ea", "/img/scrunchies/x-rt-620-s.webp?v=4e75253a", "/img/scrunchies/x-rt-620-t.webp?v=9ea64df9", "/img/tie-bow/1-s.webp?v=87aea4d2", "/img/tie-bow/1-t.webp?v=016c2af9", "/img/tie-bow/x-rc-259-s.webp?v=6732dff5", "/img/tie-bow/x-rc-259-t.webp?v=5ce29178", "/img/tie-bow/2-s.webp?v=1007a90f", "/img/tie-bow/2-t.webp?v=c8696657", "/img/tie-bow/x-rc-278-s.webp?v=e9112b3c", "/img/tie-bow/x-rc-278-t.webp?v=01c9e784", "/img/tie-bow/3-s.webp?v=8475ddf1", "/img/tie-bow/3-t.webp?v=eccf31ef", "/img/tie-bow/x-rc-307-s.webp?v=afd26e89", "/img/tie-bow/x-rc-307-t.webp?v=95348967", "/img/tie-bow/4-s.webp?v=dcd72376", "/img/tie-bow/4-t.webp?v=314232d9", "/img/tie-bow/5-s.webp?v=61a5bf94", "/img/tie-bow/5-t.webp?v=15c9f2fb", "/img/tie-bow/x-rc-267-s.webp?v=2063b737", "/img/tie-bow/x-rc-267-t.webp?v=9b6d9a98", "/img/tie-bow/6-s.webp?v=30dcc2ba", "/img/tie-bow/6-t.webp?v=f94affcd", "/img/tie-bow/x-rc-253-s.webp?v=79cd9b5e", "/img/tie-bow/x-rc-253-t.webp?v=5d6c6909", "/img/tie-bow/7-s.webp?v=7ac8ca1e", "/img/tie-bow/7-t.webp?v=38ba67d3", "/img/tie-bow/x-rc-271-s.webp?v=8c59f3f9", "/img/tie-bow/x-rc-271-t.webp?v=71cbe612", "/img/tie-bow/8-s.webp?v=1b3182fd", "/img/tie-bow/8-t.webp?v=7d6684be", "/img/tie-bow/x-rc-274-s.webp?v=786a5ecb", "/img/tie-bow/x-rc-274-t.webp?v=8de7236c", "/img/tie-bow/9-s.webp?v=d67f35a1", "/img/tie-bow/9-t.webp?v=d91517c4", "/img/tie-bow/10-s.webp?v=6cd7261d", "/img/tie-bow/10-t.webp?v=040055fc", "/img/tie-bow/x-rc-275-s.webp?v=3a2ffeea", "/img/tie-bow/x-rc-275-t.webp?v=a9fd4644", "/img/tie-bow/11-s.webp?v=76c2a7c1", "/img/tie-bow/11-t.webp?v=a09f21e3", "/img/tie-bow/x-rc-503-s.webp?v=47653c31", "/img/tie-bow/x-rc-503-t.webp?v=456eb79d", "/img/tie-bow/12-s.webp?v=59c47138", "/img/tie-bow/12-t.webp?v=e65780d5", "/img/tie-bow/x-rc-504-s.webp?v=ec5cd262", "/img/tie-bow/x-rc-504-t.webp?v=1ea57f42", "/img/tie-bow/13-s.webp?v=0b57b3a4", "/img/tie-bow/13-t.webp?v=7ba5aab4", "/img/tie-bow/14-s.webp?v=0ad4189b", "/img/tie-bow/14-t.webp?v=cea9ce57", "/img/tie-bow/15-s.webp?v=95810d44", "/img/tie-bow/15-t.webp?v=e965fe6e", "/img/tie-bow/x-rc-266-s.webp?v=077a26e4", "/img/tie-bow/x-rc-266-t.webp?v=241b6a7d", "/img/tie-bow/16-s.webp?v=fd1e07ae", "/img/tie-bow/16-t.webp?v=e5b5f183", "/img/tie-bow/x-rc-262-s.webp?v=83116bea", "/img/tie-bow/x-rc-262-t.webp?v=5b6a2a5d", "/img/tie-bow/x-rc-262-2-s.webp?v=a7ac5262", "/img/tie-bow/x-rc-262-2-t.webp?v=769c1dff", "/img/tie-bow/17-s.webp?v=0f72126b", "/img/tie-bow/17-t.webp?v=fc2716a9", "/img/tie-bow/x-rc-265-s.webp?v=ba905986", "/img/tie-bow/x-rc-265-t.webp?v=90ebb473", "/img/tie-bow/18-s.webp?v=ed6c0016", "/img/tie-bow/18-t.webp?v=6aa60d5a", "/img/tie-bow/19-s.webp?v=b9f873f9", "/img/tie-bow/19-t.webp?v=31fc0113", "/img/tie-bow/x-rc-264-s.webp?v=96027e9f", "/img/tie-bow/x-rc-264-t.webp?v=a9f20a07", "/img/tie-bow/20-s.webp?v=5430aaee", "/img/tie-bow/20-t.webp?v=0e4d885b", "/img/tie-bow/x-rc-312-s.webp?v=9d2c584a", "/img/tie-bow/x-rc-312-t.webp?v=dab16a16", "/img/tie-bow/x-rc-506-s.webp?v=375b3aff", "/img/tie-bow/x-rc-506-t.webp?v=ac76e45d", "/img/tie-bow/x-rc-507-s.webp?v=4c2abaf1", "/img/tie-bow/x-rc-507-t.webp?v=94e86901", "/img/tie-bow/x-rc-508-s.webp?v=c05a4eab", "/img/tie-bow/x-rc-508-t.webp?v=13dfd3ec", "/img/tie-bow/x-rc-509-s.webp?v=15072cd0", "/img/tie-bow/x-rc-509-t.webp?v=a33166bd", "/img/tie-bow/x-rc-514-s.webp?v=d29af75d", "/img/tie-bow/x-rc-514-t.webp?v=6aeafd32"];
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
