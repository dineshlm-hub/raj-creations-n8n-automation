// Raj Creation app (installed from Chrome or Safari): works offline.
// build.py fills in VERSION, CORE (pages, scripts, fonts, data) and PHOTOS (catalogue photos at phone size).
//
// - Pages and data (catalogue, rates, the Google Sheet prices): from the internet when there is a connection, saved
//   every time; without internet the last saved copy is used (the page then says it is offline).
// - Scripts, fonts and photos have a version in their link (?v=…), so a saved copy is always the right one.
// - The installed app saves all catalogue photos once in the background (about 11 MB); a website visitor only keeps
//   the photos they looked at. Big zoom photos are saved when opened.
// The secret rate-list link is never written in this file (anyone can read it): that page is saved once it is opened.
const VERSION = "8fed11ab";
const CORE = ["/", "/clutchers/", "/scrunchies/", "/tie-bow/", "/offline.html", "/data/catalogue.json", "/assets/app.js?v=ea74be2e", "/assets/i18n.js?v=69d15dab", "/assets/logo-mark.webp?v=650dd55d", "/assets/fonts/inter-latin.woff2?v=260c81a4", "/assets/fonts/inter-rupee.woff2?v=ac6327ed", "/assets/fonts/playfair-latin.woff2?v=ef05b30d", "/manifest.webmanifest?v=b22f0dd6", "/assets/apple-touch-icon.png?v=63aeebfe", "/assets/nav-clutchers.webp?v=f694ff6a", "/assets/nav-scrunchies.webp?v=9670f087", "/assets/nav-tie-bow.webp?v=03ed2c41"];
const PHOTOS = ["/img/clutchers/x-ch-01-s.webp?v=5c199523", "/img/clutchers/x-ch-01-t.webp?v=00e62b3a", "/img/clutchers/1-s.webp?v=1aa89979", "/img/clutchers/1-t.webp?v=939b601f", "/img/clutchers/2-s.webp?v=0e5b9c44", "/img/clutchers/2-t.webp?v=17cef46c", "/img/clutchers/3-s.webp?v=de2156b5", "/img/clutchers/3-t.webp?v=84eee19d", "/img/clutchers/x-tesla-300-s.webp?v=e5adc05d", "/img/clutchers/x-tesla-300-t.webp?v=af491431", "/img/clutchers/4-s.webp?v=463965af", "/img/clutchers/4-t.webp?v=e6f608bc", "/img/clutchers/5-s.webp?v=823b5273", "/img/clutchers/5-t.webp?v=00ce4701", "/img/clutchers/6-s.webp?v=3cd5c397", "/img/clutchers/6-t.webp?v=017b1526", "/img/clutchers/7-s.webp?v=538c65e2", "/img/clutchers/7-t.webp?v=14841849", "/img/clutchers/8-s.webp?v=01e2fdfb", "/img/clutchers/8-t.webp?v=62b45bc3", "/img/clutchers/9-s.webp?v=04937beb", "/img/clutchers/9-t.webp?v=47b228a8", "/img/clutchers/10-s.webp?v=c646e4ae", "/img/clutchers/10-t.webp?v=31833d14", "/img/clutchers/11-s.webp?v=86509496", "/img/clutchers/11-t.webp?v=158f8b2e", "/img/clutchers/12-s.webp?v=901148a7", "/img/clutchers/12-t.webp?v=8f86472e", "/img/clutchers/x-tesla-710-s.webp?v=b2712de5", "/img/clutchers/x-tesla-710-t.webp?v=39b88418", "/img/clutchers/13-s.webp?v=a0c059f0", "/img/clutchers/13-t.webp?v=e7eb315e", "/img/clutchers/14-s.webp?v=8c5c8537", "/img/clutchers/14-t.webp?v=478dcd5c", "/img/clutchers/15-s.webp?v=8d49507a", "/img/clutchers/15-t.webp?v=e2787ffc", "/img/clutchers/16-s.webp?v=fc108e37", "/img/clutchers/16-t.webp?v=ddda903e", "/img/clutchers/17-s.webp?v=45a6daf5", "/img/clutchers/17-t.webp?v=756b36cc", "/img/clutchers/18-s.webp?v=39c0a121", "/img/clutchers/18-t.webp?v=ccf46761", "/img/clutchers/19-s.webp?v=c283cdd6", "/img/clutchers/19-t.webp?v=0b6d32f7", "/img/clutchers/20-s.webp?v=76310b7d", "/img/clutchers/20-t.webp?v=efb4c585", "/img/clutchers/21-s.webp?v=63a930fc", "/img/clutchers/21-t.webp?v=9ca7ff98", "/img/clutchers/22-s.webp?v=a3bbf1bd", "/img/clutchers/22-t.webp?v=02018517", "/img/clutchers/23-s.webp?v=de6e238c", "/img/clutchers/23-t.webp?v=f30d6a34", "/img/clutchers/24-s.webp?v=e2198bd8", "/img/clutchers/24-t.webp?v=623ee0ca", "/img/clutchers/25-s.webp?v=280f810a", "/img/clutchers/25-t.webp?v=80e8fe96", "/img/clutchers/26-s.webp?v=f86c29cf", "/img/clutchers/26-t.webp?v=a9342eec", "/img/clutchers/27-s.webp?v=19136086", "/img/clutchers/27-t.webp?v=5b011037", "/img/clutchers/x-ch-50-s.webp?v=d74fef98", "/img/clutchers/x-ch-50-t.webp?v=8eb4ad77", "/img/clutchers/x-tesla-723-s.webp?v=ae427bc1", "/img/clutchers/x-tesla-723-t.webp?v=3a7efd81", "/img/scrunchies/1-s.webp?v=1bdebaab", "/img/scrunchies/1-t.webp?v=20fa2d7f", "/img/scrunchies/2-s.webp?v=de5ae6f5", "/img/scrunchies/2-t.webp?v=403f8258", "/img/scrunchies/3-s.webp?v=57c38883", "/img/scrunchies/3-t.webp?v=4de33145", "/img/scrunchies/x-903-s.webp?v=b33e247d", "/img/scrunchies/x-903-t.webp?v=e3e8ef27", "/img/scrunchies/4-s.webp?v=641ea55c", "/img/scrunchies/4-t.webp?v=0139beba", "/img/scrunchies/5-s.webp?v=56df9969", "/img/scrunchies/5-t.webp?v=372b3d42", "/img/scrunchies/x-931-s.webp?v=7fcd1a35", "/img/scrunchies/x-931-t.webp?v=8f3b8fce", "/img/scrunchies/6-s.webp?v=97ade84f", "/img/scrunchies/6-t.webp?v=0b4da5a3", "/img/scrunchies/7-s.webp?v=76efc105", "/img/scrunchies/7-t.webp?v=3dcf74b8", "/img/scrunchies/x-980-s.webp?v=512425ee", "/img/scrunchies/x-980-t.webp?v=fd6dc87e", "/img/scrunchies/8-s.webp?v=29660730", "/img/scrunchies/8-t.webp?v=0f1d41cb", "/img/scrunchies/x-986-s.webp?v=ccbc1e30", "/img/scrunchies/x-986-t.webp?v=fed29490", "/img/scrunchies/9-s.webp?v=880acabe", "/img/scrunchies/9-t.webp?v=7834b5ab", "/img/scrunchies/x-952-s.webp?v=3b7114f0", "/img/scrunchies/x-952-t.webp?v=2ad90eed", "/img/scrunchies/10-s.webp?v=362c1937", "/img/scrunchies/10-t.webp?v=ded85757", "/img/scrunchies/11-s.webp?v=6f380c7b", "/img/scrunchies/11-t.webp?v=aacdbb45", "/img/scrunchies/12-s.webp?v=9445877b", "/img/scrunchies/12-t.webp?v=8d4c1e80", "/img/scrunchies/13-s.webp?v=07074638", "/img/scrunchies/13-t.webp?v=6da3d150", "/img/scrunchies/14-s.webp?v=2a7fb8de", "/img/scrunchies/14-t.webp?v=fd4fe6e1", "/img/scrunchies/15-s.webp?v=0228b8fd", "/img/scrunchies/15-t.webp?v=f9f5c193", "/img/scrunchies/16-s.webp?v=d7591e5f", "/img/scrunchies/16-t.webp?v=1b2c2a04", "/img/scrunchies/17-s.webp?v=9ecd2551", "/img/scrunchies/17-t.webp?v=0739789d", "/img/scrunchies/x-rt-618-s.webp?v=aacc3ee1", "/img/scrunchies/x-rt-618-t.webp?v=70fd0b33", "/img/scrunchies/18-s.webp?v=99640e92", "/img/scrunchies/18-t.webp?v=7e78d027", "/img/scrunchies/x-rt-619-s.webp?v=b672e235", "/img/scrunchies/x-rt-619-t.webp?v=74509367", "/img/scrunchies/19-s.webp?v=5cd12dc1", "/img/scrunchies/19-t.webp?v=1f4ababe", "/img/scrunchies/20-s.webp?v=52b2580e", "/img/scrunchies/20-t.webp?v=f6b9d335", "/img/scrunchies/21-s.webp?v=dde8ef62", "/img/scrunchies/21-t.webp?v=1b60a912", "/img/scrunchies/22-s.webp?v=6437acee", "/img/scrunchies/22-t.webp?v=7f944822", "/img/scrunchies/x-sumo-rinkle-s.webp?v=c54981ba", "/img/scrunchies/x-sumo-rinkle-t.webp?v=6d0fe3e3", "/img/scrunchies/23-s.webp?v=17773dfa", "/img/scrunchies/23-t.webp?v=17755a66", "/img/scrunchies/24-s.webp?v=83594e1f", "/img/scrunchies/24-t.webp?v=0b3cbb5a", "/img/scrunchies/25-s.webp?v=9d6c25a0", "/img/scrunchies/25-t.webp?v=cd843b71", "/img/scrunchies/26-s.webp?v=411097e6", "/img/scrunchies/26-t.webp?v=a18d0144", "/img/scrunchies/x-j-j-jumbo-s.webp?v=6ab5d149", "/img/scrunchies/x-j-j-jumbo-t.webp?v=df60f4e6", "/img/scrunchies/27-s.webp?v=38127f3b", "/img/scrunchies/27-t.webp?v=897a06f8", "/img/scrunchies/28-s.webp?v=f74e62d8", "/img/scrunchies/28-t.webp?v=cff77971", "/img/scrunchies/29-s.webp?v=f32db45d", "/img/scrunchies/29-t.webp?v=c6868ca5", "/img/scrunchies/x-300-s.webp?v=08f85c08", "/img/scrunchies/x-300-t.webp?v=9aba5ff7", "/img/scrunchies/30-s.webp?v=2e8946da", "/img/scrunchies/30-t.webp?v=e2554aac", "/img/scrunchies/x-959-s.webp?v=4301faa9", "/img/scrunchies/x-959-t.webp?v=958be023", "/img/scrunchies/31-s.webp?v=c8ed7dab", "/img/scrunchies/31-t.webp?v=485af6bc", "/img/scrunchies/32-s.webp?v=6fc73179", "/img/scrunchies/32-t.webp?v=55617d12", "/img/scrunchies/33-s.webp?v=174cf1ce", "/img/scrunchies/33-t.webp?v=26a025dc", "/img/scrunchies/34-s.webp?v=48b31588", "/img/scrunchies/34-t.webp?v=137f8306", "/img/scrunchies/35-s.webp?v=f1604136", "/img/scrunchies/35-t.webp?v=dfbc0978", "/img/scrunchies/36-s.webp?v=d2eafc0a", "/img/scrunchies/36-t.webp?v=bd1e55e9", "/img/scrunchies/37-s.webp?v=2dd0e915", "/img/scrunchies/37-t.webp?v=d75d8a2c", "/img/scrunchies/38-s.webp?v=42acff49", "/img/scrunchies/38-t.webp?v=77765c2f", "/img/scrunchies/39-s.webp?v=37a5b35b", "/img/scrunchies/39-t.webp?v=54e05493", "/img/scrunchies/40-s.webp?v=883c756a", "/img/scrunchies/40-t.webp?v=368021ce", "/img/scrunchies/41-s.webp?v=f4ca4726", "/img/scrunchies/41-t.webp?v=804139a5", "/img/scrunchies/42-s.webp?v=1b65b99b", "/img/scrunchies/42-t.webp?v=f3e45c8b", "/img/scrunchies/43-s.webp?v=de528bf3", "/img/scrunchies/43-t.webp?v=a0008156", "/img/scrunchies/44-s.webp?v=8583d3a0", "/img/scrunchies/44-t.webp?v=aab08eb8", "/img/scrunchies/45-s.webp?v=612ad32a", "/img/scrunchies/45-t.webp?v=ace5f5b4", "/img/scrunchies/x-rj-1002-s.webp?v=4b0fd6d6", "/img/scrunchies/x-rj-1002-t.webp?v=de4bf877", "/img/scrunchies/46-s.webp?v=0f37cd9d", "/img/scrunchies/46-t.webp?v=1238e86f", "/img/scrunchies/47-s.webp?v=8e684f08", "/img/scrunchies/47-t.webp?v=3a0fb133", "/img/scrunchies/48-s.webp?v=b4f6d5d2", "/img/scrunchies/48-t.webp?v=ecbfed33", "/img/scrunchies/49-s.webp?v=1022fabf", "/img/scrunchies/49-t.webp?v=644be873", "/img/scrunchies/x-400-s.webp?v=932f57ad", "/img/scrunchies/x-400-t.webp?v=2841b059", "/img/scrunchies/50-s.webp?v=5e9e56ea", "/img/scrunchies/50-t.webp?v=5fd0357e", "/img/scrunchies/51-s.webp?v=2b3d790e", "/img/scrunchies/51-t.webp?v=665cbd2a", "/img/scrunchies/52-s.webp?v=5e161b42", "/img/scrunchies/52-t.webp?v=df88c0dd", "/img/scrunchies/53-s.webp?v=7c074249", "/img/scrunchies/53-t.webp?v=921458d2", "/img/scrunchies/54-s.webp?v=cc8cb374", "/img/scrunchies/54-t.webp?v=e615fc15", "/img/scrunchies/55-s.webp?v=5405cd64", "/img/scrunchies/55-t.webp?v=f91d56ef", "/img/scrunchies/56-s.webp?v=77989252", "/img/scrunchies/56-t.webp?v=5b6cdd6c", "/img/scrunchies/57-s.webp?v=c2fb2376", "/img/scrunchies/57-t.webp?v=ffcb3b17", "/img/scrunchies/58-s.webp?v=3c9e85f7", "/img/scrunchies/58-t.webp?v=fc3a3976", "/img/scrunchies/x-1105-s.webp?v=929cf0cd", "/img/scrunchies/x-1105-t.webp?v=0a900a28", "/img/scrunchies/x-1111-s.webp?v=a2c7de50", "/img/scrunchies/x-1111-t.webp?v=764db19c", "/img/scrunchies/x-1111-2-s.webp?v=d7026d88", "/img/scrunchies/x-1111-2-t.webp?v=c584aad7", "/img/scrunchies/x-1125-s.webp?v=39eceb35", "/img/scrunchies/x-1125-t.webp?v=283c588a", "/img/scrunchies/x-1126-s.webp?v=b3965132", "/img/scrunchies/x-1126-t.webp?v=3db94cc4", "/img/scrunchies/x-1127-s.webp?v=5b879767", "/img/scrunchies/x-1127-t.webp?v=0247b034", "/img/scrunchies/x-340-s.webp?v=5156f4b8", "/img/scrunchies/x-340-t.webp?v=613c4f95", "/img/scrunchies/x-403-s.webp?v=71780bf4", "/img/scrunchies/x-403-t.webp?v=5ca5985f", "/img/scrunchies/x-410-s.webp?v=31df0c55", "/img/scrunchies/x-410-t.webp?v=7810736c", "/img/scrunchies/x-411-s.webp?v=98aa2f69", "/img/scrunchies/x-411-t.webp?v=ae7802ea", "/img/scrunchies/x-413-s.webp?v=6541f62e", "/img/scrunchies/x-413-t.webp?v=46604270", "/img/scrunchies/x-414-s.webp?v=4ed4476b", "/img/scrunchies/x-414-t.webp?v=381bb3c9", "/img/scrunchies/x-415-s.webp?v=14df352d", "/img/scrunchies/x-415-t.webp?v=fa0b885e", "/img/scrunchies/x-417-s.webp?v=8b6bab01", "/img/scrunchies/x-417-t.webp?v=b487cca7", "/img/scrunchies/x-418-s.webp?v=41d3c182", "/img/scrunchies/x-418-t.webp?v=581658b4", "/img/scrunchies/x-421-s.webp?v=0fb97ee6", "/img/scrunchies/x-421-t.webp?v=d202e658", "/img/scrunchies/x-435-s.webp?v=a0eb236f", "/img/scrunchies/x-435-t.webp?v=f7173e22", "/img/scrunchies/x-436-s.webp?v=94bea0b2", "/img/scrunchies/x-436-t.webp?v=7910fd62", "/img/scrunchies/x-439-s.webp?v=ed31fb17", "/img/scrunchies/x-439-t.webp?v=5ba412db", "/img/scrunchies/x-440-s.webp?v=1168a918", "/img/scrunchies/x-440-t.webp?v=1039c143", "/img/scrunchies/x-845-s.webp?v=267ebf91", "/img/scrunchies/x-845-t.webp?v=d91440c5", "/img/scrunchies/x-902-s.webp?v=d622f258", "/img/scrunchies/x-902-t.webp?v=c7fecbaf", "/img/scrunchies/x-914-s.webp?v=462b0cdf", "/img/scrunchies/x-914-t.webp?v=104fbf4c", "/img/scrunchies/x-915-s.webp?v=4658c1b0", "/img/scrunchies/x-915-t.webp?v=413c42de", "/img/scrunchies/x-924-s.webp?v=e50570be", "/img/scrunchies/x-924-t.webp?v=14b757e3", "/img/scrunchies/x-930-s.webp?v=4fd82b5a", "/img/scrunchies/x-930-t.webp?v=a8be578a", "/img/scrunchies/x-935-s.webp?v=5032a684", "/img/scrunchies/x-935-t.webp?v=c43c2458", "/img/scrunchies/x-947-s.webp?v=1c67cdba", "/img/scrunchies/x-947-t.webp?v=bcf3f69c", "/img/scrunchies/x-970-s.webp?v=631b9839", "/img/scrunchies/x-970-t.webp?v=f957a957", "/img/scrunchies/x-977-s.webp?v=7362c77a", "/img/scrunchies/x-977-t.webp?v=21d6bce8", "/img/scrunchies/x-989-s.webp?v=d9e30202", "/img/scrunchies/x-989-t.webp?v=0bc4c7dd", "/img/scrunchies/x-990-s.webp?v=247e5af9", "/img/scrunchies/x-990-t.webp?v=94a2d11e", "/img/scrunchies/x-rt-616-s.webp?v=3aa91ada", "/img/scrunchies/x-rt-616-t.webp?v=d000255d", "/img/scrunchies/x-rj-1009-s.webp?v=8828d952", "/img/scrunchies/x-rj-1009-t.webp?v=51d8376a", "/img/scrunchies/x-rj-1011-s.webp?v=e15262eb", "/img/scrunchies/x-rj-1011-t.webp?v=d656a428", "/img/scrunchies/x-rt-606-s.webp?v=618649bb", "/img/scrunchies/x-rt-606-t.webp?v=c5e21004", "/img/scrunchies/x-rt-608-s.webp?v=f2a8324d", "/img/scrunchies/x-rt-608-t.webp?v=8432d3bf", "/img/scrunchies/x-rt-608-2-s.webp?v=d20ae661", "/img/scrunchies/x-rt-608-2-t.webp?v=9cad85fe", "/img/scrunchies/x-rt-608-3-s.webp?v=aa5ca200", "/img/scrunchies/x-rt-608-3-t.webp?v=29a24b15", "/img/scrunchies/x-rt-608-4-s.webp?v=6940efb8", "/img/scrunchies/x-rt-608-4-t.webp?v=02f2d27d", "/img/scrunchies/x-rt-608-5-s.webp?v=aa21d76d", "/img/scrunchies/x-rt-608-5-t.webp?v=bd99487d", "/img/scrunchies/x-rt-610-s.webp?v=fe801188", "/img/scrunchies/x-rt-610-t.webp?v=bb6c70d4", "/img/scrunchies/x-rt-610-2-s.webp?v=cac70c4e", "/img/scrunchies/x-rt-610-2-t.webp?v=b7d7d677", "/img/scrunchies/x-rt-620-s.webp?v=0f2e23b0", "/img/scrunchies/x-rt-620-t.webp?v=4bdf9b57", "/img/tie-bow/1-s.webp?v=622fe52c", "/img/tie-bow/1-t.webp?v=79aeaa7e", "/img/tie-bow/x-rc-259-s.webp?v=0bc0b70d", "/img/tie-bow/x-rc-259-t.webp?v=eb67a6eb", "/img/tie-bow/2-s.webp?v=c7eed895", "/img/tie-bow/2-t.webp?v=b743d114", "/img/tie-bow/x-rc-278-s.webp?v=0846a494", "/img/tie-bow/x-rc-278-t.webp?v=5cb720fe", "/img/tie-bow/3-s.webp?v=4c71664d", "/img/tie-bow/3-t.webp?v=da29c0bf", "/img/tie-bow/x-rc-307-s.webp?v=6960a2ba", "/img/tie-bow/x-rc-307-t.webp?v=54191e13", "/img/tie-bow/4-s.webp?v=6723c2f7", "/img/tie-bow/4-t.webp?v=c259488e", "/img/tie-bow/5-s.webp?v=bec21882", "/img/tie-bow/5-t.webp?v=a718ed17", "/img/tie-bow/x-rc-267-s.webp?v=eb35bebb", "/img/tie-bow/x-rc-267-t.webp?v=6d872228", "/img/tie-bow/6-s.webp?v=7151d64a", "/img/tie-bow/6-t.webp?v=5dfb8d8a", "/img/tie-bow/x-rc-253-s.webp?v=16e51fa3", "/img/tie-bow/x-rc-253-t.webp?v=6be6ec65", "/img/tie-bow/7-s.webp?v=c9ace051", "/img/tie-bow/7-t.webp?v=9dd3332f", "/img/tie-bow/x-rc-271-s.webp?v=f93a8142", "/img/tie-bow/x-rc-271-t.webp?v=8541c244", "/img/tie-bow/8-s.webp?v=53937719", "/img/tie-bow/8-t.webp?v=06c69f25", "/img/tie-bow/x-rc-274-s.webp?v=a433524e", "/img/tie-bow/x-rc-274-t.webp?v=bf253ea8", "/img/tie-bow/9-s.webp?v=4cd50ca0", "/img/tie-bow/9-t.webp?v=74e1caec", "/img/tie-bow/10-s.webp?v=7ec30598", "/img/tie-bow/10-t.webp?v=6a4a072c", "/img/tie-bow/x-rc-275-s.webp?v=945626fe", "/img/tie-bow/x-rc-275-t.webp?v=c6f4633d", "/img/tie-bow/11-s.webp?v=c63f3208", "/img/tie-bow/11-t.webp?v=9bdd7dd5", "/img/tie-bow/x-rc-503-s.webp?v=7a88e18c", "/img/tie-bow/x-rc-503-t.webp?v=f65ec4b5", "/img/tie-bow/12-s.webp?v=99faf621", "/img/tie-bow/12-t.webp?v=b781bdb8", "/img/tie-bow/x-rc-504-s.webp?v=18bff0a6", "/img/tie-bow/x-rc-504-t.webp?v=8b5f71b3", "/img/tie-bow/13-s.webp?v=b3066795", "/img/tie-bow/13-t.webp?v=e669ed7a", "/img/tie-bow/14-s.webp?v=5f93bb82", "/img/tie-bow/14-t.webp?v=744fa80b", "/img/tie-bow/15-s.webp?v=e75b3cd4", "/img/tie-bow/15-t.webp?v=cfba4205", "/img/tie-bow/x-rc-266-s.webp?v=6f1f1254", "/img/tie-bow/x-rc-266-t.webp?v=6e17a42f", "/img/tie-bow/16-s.webp?v=2939c2dd", "/img/tie-bow/16-t.webp?v=fa2dd685", "/img/tie-bow/x-rc-262-s.webp?v=7ea381d6", "/img/tie-bow/x-rc-262-t.webp?v=436ddf3f", "/img/tie-bow/x-rc-262-2-s.webp?v=8a8f8851", "/img/tie-bow/x-rc-262-2-t.webp?v=5b00a78c", "/img/tie-bow/17-s.webp?v=df763bec", "/img/tie-bow/17-t.webp?v=dd1becee", "/img/tie-bow/x-rc-265-s.webp?v=79473f75", "/img/tie-bow/x-rc-265-t.webp?v=ca679f78", "/img/tie-bow/18-s.webp?v=3ba74772", "/img/tie-bow/18-t.webp?v=757fc2bd", "/img/tie-bow/19-s.webp?v=f6f7ef3f", "/img/tie-bow/19-t.webp?v=b132ad1e", "/img/tie-bow/x-rc-264-s.webp?v=1a3f0236", "/img/tie-bow/x-rc-264-t.webp?v=3c838b52", "/img/tie-bow/20-s.webp?v=da487e0d", "/img/tie-bow/20-t.webp?v=64fd8fbd", "/img/tie-bow/x-rc-312-s.webp?v=e0bd7aae", "/img/tie-bow/x-rc-312-t.webp?v=454a0979", "/img/tie-bow/x-rc-506-s.webp?v=5c820ae7", "/img/tie-bow/x-rc-506-t.webp?v=c28d75b9", "/img/tie-bow/x-rc-507-s.webp?v=8ed742b0", "/img/tie-bow/x-rc-507-t.webp?v=16319190", "/img/tie-bow/x-rc-508-s.webp?v=b87dfe6e", "/img/tie-bow/x-rc-508-t.webp?v=63a900b8", "/img/tie-bow/x-rc-509-s.webp?v=17c9cf19", "/img/tie-bow/x-rc-509-t.webp?v=4956cb83", "/img/tie-bow/x-rc-514-s.webp?v=a864be02", "/img/tie-bow/x-rc-514-t.webp?v=d59a2f2c", "/img/hero/clutchers-rc-200.webp?v=eb299e15", "/img/hero/scrunchies-970.webp?v=bc6c91a6", "/img/hero/tie-bow-rc-266.webp?v=82baa2e5", "/img/hero/scrunchies-322.webp?v=dc4185ac", "/img/hero/clutchers-tesla-703.webp?v=8fc5d54f", "/img/hero/scrunchies-940.webp?v=3f167ebe", "/assets/poster-480.webp?v=60198db2", "/assets/hero-mood.webp?v=bb3e8ff0", "/assets/flatlay.webp"];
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
