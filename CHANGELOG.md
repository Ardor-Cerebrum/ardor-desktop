## [1.0.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v1.0.1...v1.0.2) (2026-12-27)


### Bug Fixes

* **release:** bundle solutions-ui v4.2.0 ([3095a65](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3095a65edfd8e4ab6e161becd5068bd8b17882e9))

## [1.0.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v1.0.0...v1.0.1) (2026-12-26)


### Bug Fixes

* **release:** bundle solutions-ui v4.1.0 ([f143c83](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f143c83489e8b3394abff5febc9b981cf5dcf15e))

# [1.0.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.33...v1.0.0) (2026-12-25)


* feat(ARD-4397)!: relay only channel sockets to the chat gateway ([#154](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/154)) ([d5552d7](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d5552d77be2ec7fcb2ad2c3233ca51f26e8f3cb9))


### BREAKING CHANGES

* a bundled shell that opens /cerebrum-native/app-server?thread=…
has no chat. This build needs the shell and the Agent Chat tile of ARD-4397.

Issue: ARD-4397

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

* refactor(ARD-4397): relay any gateway channel, not only the chat's path shape

A new channel of the gateway no longer needs a Desktop release: the relay forwards a
/cerebrum-native/ path that offers the channel subprotocol, and the gateway checks the
path and the ticket.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

* fix(release): bundle solutions-ui v4.0.0

The relay of this branch and the shell that opens chat through a channel ship in one
Desktop build: either one without the other has no chat.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

## [0.9.33](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.32...v0.9.33) (2026-12-25)


### Bug Fixes

* **release:** bundle solutions-ui v3.242.0 ([71c29ae](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/71c29ae0aeba0459e46ea0c36ae58d69eaf4ca31))

## [0.9.32](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.31...v0.9.32) (2026-12-25)


### Bug Fixes

* **release:** bundle solutions-ui v3.241.8 ([#153](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/153)) ([b6de28c](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b6de28c485d3c0ca68579b6fb1a51ee84171ece5))

## [0.9.31](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.30...v0.9.31) (2026-12-24)


### Bug Fixes

* **release:** bundle solutions-ui v3.241.4 ([62699a6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/62699a614718fe8e39b4a221f9e52398b5c61f2d))

## [0.9.30](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.29...v0.9.30) (2026-12-24)


### Bug Fixes

* **release:** bundle solutions-ui v3.241.3 ([0c119f4](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/0c119f4b5b8d906702f4ada4cf4529fb43e5f3ab))

## [0.9.29](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.28...v0.9.29) (2026-12-24)


### Bug Fixes

* **ARD-4377:** drop the stale plist audit exception ([68d81be](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/68d81be948e88f66a4eba9ba31791c6928dbee49))
* **ARD-4377:** keep plist pinned as reviewed build tooling ([c052ed7](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c052ed72ca6af66e05d7b10565e3d257b3c65267))

## [0.9.28](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.27...v0.9.28) (2026-12-23)


### Bug Fixes

* **release:** bundle solutions-ui v3.237.1 ([#147](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/147)) ([a30ec11](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a30ec113240649ee742de78ef6189f315c0c64dc))

## [0.9.27](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.26...v0.9.27) (2026-12-22)


### Bug Fixes

* **release:** bundle solutions-ui v3.236.0 ([5dd09a0](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5dd09a01c4b3d5e1f57cf03f888fe9cbee02f4a3))

## [0.9.26](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.25...v0.9.26) (2026-12-22)


### Bug Fixes

* **ARD-4322:** accept the plist advisory and drop the stale glob exception ([1c14a70](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/1c14a70b58f3a0924c0224ed3111afc0fdd3ddfe))
* **ARD-4322:** accept the promzard advisory in the npm bundle ([c0bbf05](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c0bbf05a6e052372b77f325b0e5697a4d93a9832))

## [0.9.25](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.24...v0.9.25) (2026-12-20)


### Bug Fixes

* **release:** bundle solutions-ui v3.231.0 ([ad2b263](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ad2b263a28dc1152bdfe2403eeabaaed07a0053d))

## [0.9.24](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.23...v0.9.24) (2026-12-20)


### Bug Fixes

* **release:** bundle solutions-ui v3.230.0 ([a947f7c](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a947f7cd558cc6007d055db928f00c2304898b52))

## [0.9.23](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.22...v0.9.23) (2026-12-18)


### Bug Fixes

* **release:** bundle solutions-ui v3.229.2 ([5f2329e](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5f2329e1aec2462bf2d81d319d0bdd742e3d450d))

## [0.9.22](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.21...v0.9.22) (2026-12-18)


### Bug Fixes

* **release:** bundle solutions-ui v3.229.0 ([89deb22](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/89deb22f0f1306181f22623b5bfe645ff1bbd5de))

## [0.9.21](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.20...v0.9.21) (2026-12-18)


### Bug Fixes

* **release:** bundle solutions-ui v3.227.0 ([ec34e49](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ec34e49748b5af61fc91483242f96e202769db61))

## [0.9.20](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.19...v0.9.20) (2026-12-17)


### Bug Fixes

* **release:** bundle solutions-ui v3.225.1 ([d83a620](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d83a620a5f4622f327afe50605330132f7892e94))

## [0.9.19](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.18...v0.9.19) (2026-12-16)


### Bug Fixes

* **release:** bundle solutions-ui v3.223.2 ([d8cf950](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d8cf9504e1b4945f9f6506f380b2bcd321b6cdde))

## [0.9.18](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.17...v0.9.18) (2026-12-12)


### Bug Fixes

* **release:** bundle solutions-ui v3.218.0 ([712b3b2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/712b3b25ce1759f72be45fcfbd368fc8ed5ae728))
* **release:** bundle solutions-ui v3.220.0 ([302529e](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/302529e1bbadb89dcf4ff7b668a453e4d1215ace))

## [0.9.18](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.17...v0.9.18) (2026-12-11)


### Bug Fixes

* **release:** bundle solutions-ui v3.218.0 ([712b3b2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/712b3b25ce1759f72be45fcfbd368fc8ed5ae728))

## [0.9.17](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.16...v0.9.17) (2026-12-11)


### Bug Fixes

* **release:** bundle solutions-ui v3.216.2 ([#133](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/133)) ([b9b795f](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b9b795ff69a374f9667c9c4e69d9993f838da7d4))

## [0.9.16](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.15...v0.9.16) (2026-12-10)


### Bug Fixes

* **release:** bundle solutions-ui v3.216.1 ([#131](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/131)) ([d4d6c84](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d4d6c84820c626064781c46dd2963131be28c157))

## [0.9.15](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.14...v0.9.15) (2026-12-10)


### Performance Improvements

* **ARD-3982:** avoid Desktop identity preflight waits ([#132](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/132)) ([48ac1ec](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/48ac1ec595333154cc9631ee047765b3be1a2ee1))

## [0.9.14](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.13...v0.9.14) (2026-12-09)


### Bug Fixes

* **release:** bundle solutions-ui v3.213.0 ([3330ba7](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3330ba79f1e55655f2e9cc210ce04b32d462fb6a))

## [0.9.13](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.12...v0.9.13) (2026-12-08)


### Bug Fixes

* **release:** bundle solutions-ui v3.209.2 ([e901ef3](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e901ef3e835cc658ed6dc805254b6501c240baac))

## [0.9.12](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.11...v0.9.12) (2026-12-08)


### Bug Fixes

* **ARD-4069:** accept the reviewed glob and tar advisories in the dependency audit ([8af6973](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/8af6973388d5f3aaab664dbca5ea4b49bdc7b25d))

## [0.9.11](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.10...v0.9.11) (2026-12-07)


### Bug Fixes

* **release:** bundle solutions-ui v3.208.2 ([82fc545](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/82fc5459c762caf904b598e02ecdde3932d930a1))

## [0.9.10](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.9...v0.9.10) (2026-12-03)


### Bug Fixes

* **ARD-4024:** override patched tar and ws for the dependency audit ([ebae5da](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ebae5daeef2f92ba105188463319e52f9c4a39d9))

## [0.9.9](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.8...v0.9.9) (2026-12-01)


### Bug Fixes

* **release:** bundle solutions-ui v3.207.6 ([e9f4809](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e9f480983e047ee5c934c5982b95146691f1496e))

## [0.9.8](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.7...v0.9.8) (2026-12-01)


### Bug Fixes

* **deps:** patch glob and cross-spawn audit advisories ([be40585](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/be405859d8c744c6c09cd37c41c5ef8651ce3a14))

## [0.9.7](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.6...v0.9.7) (2026-11-30)


### Bug Fixes

* **release:** bundle solutions-ui v3.207.3 ([c154827](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c154827a0ce8039bbe8db9858f5445dd8e92fc04))

## [0.9.6](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.5...v0.9.6) (2026-11-30)


### Bug Fixes

* **release:** bundle solutions-ui v3.206.0 ([53781d2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/53781d2d19bd6f4915a2e905d4d972bfdd59cce0))

## [0.9.5](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.4...v0.9.5) (2026-11-29)


### Bug Fixes

* **release:** bundle solutions-ui v3.205.0 ([#119](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/119)) ([2171c93](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2171c93331dc4e8f5990cb983d07df9394af2436))

## [0.9.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.3...v0.9.4) (2026-11-27)


### Bug Fixes

* **release:** bundle solutions-ui v3.204.0 ([5368f8f](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5368f8f1e376132fd44dd78d975fd503d9512a71))

## [0.9.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.2...v0.9.3) (2026-11-25)


### Bug Fixes

* **release:** bundle solutions-ui v3.203.0 ([d8e599a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d8e599a82333911aab87d38692b4b6d7b70f2fd6))

## [0.9.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.1...v0.9.2) (2026-11-25)


### Bug Fixes

* **ARD-3836:** configure the tile app registry in Desktop builds ([#116](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/116)) ([e302d9e](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e302d9e09da474244a07c2e791bf78e3044a571a))

## [0.9.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.9.0...v0.9.1) (2026-11-24)


### Bug Fixes

* **release:** bundle solutions-ui v3.201.1 ([#113](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/113)) ([e9f57ab](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e9f57abbdf0195d9b0277a924c1bef98b8b3a8bc))

# [0.9.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.27...v0.9.0) (2026-11-20)


### Features

* **ARD-3843:** sign a connector in through the browser and return to the app ([9f1b058](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/9f1b058c5096ccb623e4b285db1fccf8e64f6232))

## [0.8.27](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.26...v0.8.27) (2026-11-18)


### Bug Fixes

* **ARD-3833:** cover stars in unclosed character classes ([873a4f6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/873a4f65fc384bbaea39c36b68f0ce81dcf5d405))
* **ARD-3833:** patch picomatch and restore desktop dependency audit ([b58d641](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b58d6418e958bcf116257704635818a996a99fd0))
* **ARD-3833:** preserve lone-star matching context ([91dde7f](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/91dde7f15e738cd5205e0f81296dbe9713598c17))
* **release:** bundle solutions-ui v3.197.1 ([3a10950](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3a10950fbefae7a56198aa6eb0e6d052a9232fe6))
* **release:** bundle solutions-ui v3.197.1 ([#109](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/109)) ([91d7489](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/91d7489acf4ee776b21e8bbf22e7a2fe9f77a4f4))

## [0.8.26](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.25...v0.8.26) (2026-11-05)


### Bug Fixes

* **ARD-3344:** allow feature-stage desktop WebSocket relays ([11f3946](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/11f394636b1c61a5c753feb46bbae665f9402f77))
* **ARD-3344:** allow feature-stage desktop WebSocket relays ([#93](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/93)) ([87e5f6f](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/87e5f6f55af4925fe12fb397161935c945f9c70c))
* **ARD-3344:** merge current main into native relay fix ([be5383a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/be5383abd524a421681cbf6c5dcf3129b492147a))
* **ARD-3344:** merge current main into native relay fix ([6894477](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/68944779585f1eea73ca4063108ab02790fded4f))
* **ARD-3344:** refresh feature-stage relays against main ([33db849](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/33db849510fe5fdaeaa2a04b71ad7e4fd800221e))
* **ARD-3344:** validate native relays on both desktop platforms ([4d2b8eb](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4d2b8eb5a89b2bac1b43c3b74adbb18dbd2f65d9))

## [0.8.25](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.24...v0.8.25) (2026-11-04)


### Bug Fixes

* **release:** bundle solutions-ui v3.193.0 ([#108](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/108)) ([12af8d1](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/12af8d1ff848c58989dc9c3dc52560b9e722d83d))

## [0.8.24](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.23...v0.8.24) (2026-11-02)


### Bug Fixes

* **audit:** keep npm bundle metadata in a Map ([176e433](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/176e4337c0ab9c7c92ee63485901cda3ff352d60))
* **build:** return promises from Forge 8 packaging hooks ([246f6bd](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/246f6bd45b8c8555811ceb7d2d97a4a0dd8413b1))
* **build:** use Packager 20 hook argument objects ([e381fac](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e381faccd651ed5a8689bce3ffd0889811c179d2))

## [0.8.23](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.22...v0.8.23) (2026-10-31)


### Bug Fixes

* **release:** bundle UI v3.189.0 with patched build tooling ([ba6f89d](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ba6f89de77235ced31c889eb173691092f5efcff))
* **release:** clarify patched tooling verification ([935cf42](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/935cf42843d96ab200a5d77e78296d13298a8457))

## [0.8.22](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.21...v0.8.22) (2026-10-29)


### Bug Fixes

* **release:** bundle solutions-ui v3.181.1 ([f9a9ef2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f9a9ef258747bc6965867f797ef6fac6ba827be3))

## [0.8.21](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.20...v0.8.21) (2026-10-29)

## [0.8.20](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.19...v0.8.20) (2026-10-23)


### Bug Fixes

* **release:** bundle solutions-ui v3.171.0 and repair dependency audit ([#102](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/102)) ([2973c37](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2973c3740fa3c3fcdfb2c7dbd83bc263cc027f8e))

## [0.8.19](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.18...v0.8.19) (2026-10-18)


### Bug Fixes

* **release:** bundle solutions-ui v3.163.2 ([6b61290](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/6b61290c34e3ccacce8b745fc19089d9b286f5d8))

## [0.8.18](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.17...v0.8.18) (2026-10-15)


### Bug Fixes

* **release:** bundle solutions-ui v3.158.0 ([3215275](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/321527504770f8c7a9b9e6fec1cc8fff922eaa2b))

## [0.8.17](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.16...v0.8.17) (2026-10-14)


### Bug Fixes

* **release:** bundle solutions-ui v3.155.0 ([5400b64](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5400b649116a52e004a2c8de2b2f8f4a2fd1c968))

## [0.8.16](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.15...v0.8.16) (2026-10-08)


### Bug Fixes

* **release:** bundle solutions-ui v3.147.9 ([#91](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/91)) ([eac778e](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/eac778e8b1d45bc44ce18ed52bc9d460909d19cd))

## [0.8.15](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.14...v0.8.15) (2026-10-04)

## [0.8.14](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.13...v0.8.14) (2026-09-27)


### Bug Fixes

* **release:** bundle solutions-ui v3.139.0 ([#90](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/90)) ([c159bfc](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c159bfc062c9ef3b18dfc7153bf085e13a1e39f4))

## [0.8.13](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.12...v0.8.13) (2026-09-24)


### Bug Fixes

* **release:** bundle solutions-ui v3.137.0 ([#85](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/85)) ([a703ead](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a703ead265cf450f1d44b6c7c1b95dbd03ac7009))

## [0.8.12](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.11...v0.8.12) (2026-09-24)


### Bug Fixes

* **ARD-3215:** repair bundled UI setup-node pin ([bba2cf8](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/bba2cf893cb9d58da8bdd5283c6f6ad4f650e543))

## [0.8.11](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.10...v0.8.11) (2026-09-23)


### Bug Fixes

* **deps:** upgrade ws past security advisories ([de15066](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/de1506647b15e122cbfd98fd1266e29033769ca8))
* **desktop:** constrain native websocket relay target ([907eaab](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/907eaab7bf5a76900df204ba3c4efa8aa0e8bc6a))
* **desktop:** forward scoped native cookies and safe WebSocket closes ([3223060](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3223060fa711dc1e776bc48abf70f038305cf95c))
* **desktop:** relay Cerebrum native transport from Electron ([b64b4af](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b64b4af592440ac522694085c8130b7ab26a7fe4))
* **desktop:** share pending auth callback startup ([8330998](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/83309981525838481dd53272b05673b3d9828106))
* **desktop:** validate ARD-3125 stage package ([d627975](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d627975cc54ad6b48d5ddf8c6bf127c8988a6d57))
* **desktop:** validate native websocket relay targets ([ecc6265](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ecc62651498479054a8fb349437fe90d492154da))

## [0.8.10](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.9...v0.8.10) (2026-09-16)


### Bug Fixes

* **release:** bundle solutions-ui v3.126.4 ([1604f5a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/1604f5aa1a4feb450196cfedbd50b1c5b40a0f26))

## [0.8.9](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.8...v0.8.9) (2026-09-14)


### Bug Fixes

* **release:** bundle solutions-ui v3.125.3 ([b146e73](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b146e734913c3d95b0ff3d5bc51eddaa1f95d411))

## [0.8.8](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.7...v0.8.8) (2026-09-14)


### Bug Fixes

* **release:** bundle solutions-ui v3.125.2 ([d70e9ac](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/d70e9ac13c8430ace429e4ebbd5effa6080b3be9))

## [0.8.7](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.6...v0.8.7) (2026-09-14)


### Bug Fixes

* **release:** bundle solutions-ui v3.123.0 ([#79](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/79)) ([b45eaae](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b45eaae9ef3e3da4a412008a5ff681deeed2caf5))

## [0.8.6](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.5...v0.8.6) (2026-09-12)


### Bug Fixes

* **release:** bundle solutions-ui v3.120.1 ([#77](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/77)) ([e27f244](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e27f24407174643bb9d3cfb4faa4118bcddc896e))

## [0.8.5](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.4...v0.8.5) (2026-09-11)


### Bug Fixes

* **release:** bundle solutions-ui v3.119.0 ([e1c246c](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e1c246ccae0c38ad87f3d848c3d0925fd9900f52))

## [0.8.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.3...v0.8.4) (2026-09-11)


### Bug Fixes

* **release:** bundle solutions-ui v3.115.0 ([dc39816](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/dc39816cd62cc173b7c8807b679388b2403cc1af))

## [0.8.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.2...v0.8.3) (2026-09-11)


### Bug Fixes

* **release:** bundle solutions-ui v3.114.0 ([504f207](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/504f207ac5e4b3baf24b00836c1d35e7a534d661))
* **release:** bundle solutions-ui v3.114.2 ([a721f14](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a721f14bb8bc2c80003cf2025deafe1d234d221b))

## [0.8.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.1...v0.8.2) (2026-09-10)


### Bug Fixes

* **release:** bundle solutions-ui v3.113.2 ([caf6d14](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/caf6d1481fd52113eeb5fcb246173f210fce059a))

## [0.8.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.8.0...v0.8.1) (2026-09-09)

# [0.8.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.7.3...v0.8.0) (2026-09-08)


### Bug Fixes

* **ARD-2622:** harden native notification delivery ([2408a2a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2408a2a8768751b762dc7eee23beafaa64c5dd01))
* **ARD-2622:** pin configurable desktop CSP ([5b69f24](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5b69f247e74d71d1e37b4e6d8020d1bcad5dfc57))
* **ARD-2622:** update desktop notification UI pin ([e8bf93d](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e8bf93d3467ca212d099520c5dffca5e99b98070))
* **release:** bundle solutions-ui v3.102.3 and supersede stale drafts ([#71](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/71)) ([4cf18d6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4cf18d6d8b3513c7242d19156e63bbd7190d2cbb))


### Features

* **ARD-2622:** add native notification controller ([98041ee](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/98041ee257453cae0960d1ef761aa3a283187a2f))
* **ARD-2622:** expose native notification bridge ([8a78fbc](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/8a78fbceba4674aa4ad475625e930a6250ce0c1b))
* **ARD-2622:** keep desktop active after window close ([ab8ef19](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ab8ef19fb7aeace625bca4ed6152f9b3bbb9e6b2))

## [0.7.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.7.2...v0.7.3) (2026-09-07)


### Bug Fixes

* **ARD-3041:** validate cloud terminal WebSocket origins ([a53dfe3](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a53dfe3b3b542a89eab3e6d7989f60281ebb356e))

## [0.7.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.7.1...v0.7.2) (2026-09-07)


### Bug Fixes

* **release:** bundle solutions-ui v3.99.0 ([#68](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/68)) ([18c54ce](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/18c54ce67679ac82425033c1856ba6f682fab9ab))

## [0.7.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.7.0...v0.7.1) (2026-09-03)


### Bug Fixes

* **release:** restore latest Electron releases ([3aa5694](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3aa5694cce463d277f54747a8b665f303f51bf53))

# [0.7.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.6.4...v0.7.0) (2026-08-21)


### Bug Fixes

* **ARD-2631:** update packaged UI fixtures for CSP ([20d3b66](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/20d3b669502aa107b3b29d3de620f15c6e8bd0da))
* **release:** recognize GitHub draft placeholders [skip ci] ([4faa282](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4faa28207485218d9d1785e8d71db2f259fc8139))
* **terminal:** close native CI process handles ([899ade8](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/899ade82b289c20f2b5e2466987113f9a67cbd9a))
* **terminal:** harden native process boundaries ([4c65562](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4c655627ddbc52253eb38e91fc422ba6291c1f94))
* **terminal:** repair packaged native runtime ([6611a20](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/6611a20ad07e4226d9ad853735cd2865fc74b56d))
* **terminal:** unpack macOS spawn helper ([8f6cf34](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/8f6cf34efe808f2d73cc34d93b01d4c066df4b23))


### Features

* **ARD-2631:** add Electron terminal runtime ([c698baf](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c698bafc3a5ecb1958ffaab56b625cd4cf34e5b5))
* **ARD-2631:** add selectable local shell profiles ([14d2902](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/14d2902d760e551e90738d1c46c629a114b91a10))

## [0.6.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.6.3...v0.6.4) (2026-08-20)


### Bug Fixes

* **release:** unstick update metadata signing ([87a28cc](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/87a28cc4be56de6d129cc7d3ae3212803eaa41be))

## [0.6.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.6.2...v0.6.3) (2026-08-20)


### Bug Fixes

* **release:** bundle solutions-ui v3.86.0 ([fb628a2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/fb628a2325ed238867031222040b24c459561ee2))

## [0.6.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.6.1...v0.6.2) (2026-08-19)


### Bug Fixes

* **release:** bundle solutions-ui v3.85.1 ([85d4763](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/85d4763370705c62023fb71b43f0fd7078c56f9c))

## [0.6.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.6.0...v0.6.1) (2026-08-18)


### Bug Fixes

* **browser:** allow credentialed page URLs ([25740e0](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/25740e049edde25284dce53453e4a42cc74add3d))
* **browser:** keep Chromium load errors visible ([8a8e166](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/8a8e16606d3ba2b7708fa71361296638c8228a5e))
* **browser:** open inline PDF links in the viewer ([20345ea](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/20345eaab375890c18febced7591f8b32a39ba6e))
* **browser:** surface page load errors ([862f85d](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/862f85dc12f435db03a4662d711fdc0bcb126508))
* **browser:** upgrade public HTTP navigation ([5312210](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/5312210dcc74df9e7a835929bfc5f403d3c5725b))

# [0.6.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.5.2...v0.6.0) (2026-08-17)


### Features

* **ARD-2595:** ship Electron browser parity and signed updates ([#43](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/43)) ([8aab548](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/8aab548b3d4d338a70fc39bb3006d04035717aac))

## [0.5.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.5.1...v0.5.2) (2026-08-17)


### Bug Fixes

* **release:** publish final Tauri migration app ([86bae57](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/86bae5744616913530b645cfdb34603731fb86d8))

## [0.5.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.5.0...v0.5.1) (2026-08-13)


### Bug Fixes

* **release:** bundle solutions-ui v3.76.1 ([97dd11a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/97dd11a59a8a0238066e37b8ea81c9e8b9c8a128))

# [0.5.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.5...v0.5.0) (2026-08-12)


### Features

* **icons:** update app icon ([#42](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/42)) ([1d605de](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/1d605de296c311695d4dff2a589171b052ff277f))

## [0.4.5](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.4...v0.4.5) (2026-08-12)


### Bug Fixes

* **release:** bundle solutions-ui v3.75.0 ([#44](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/44)) ([6deec8e](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/6deec8eddc0a6502ebd752bf39b98289bd84e559))

## [0.4.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.3...v0.4.4) (2026-08-08)


### Bug Fixes

* **release:** bundle solutions-ui v3.72.0 ([#41](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/41)) ([c40e4a0](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c40e4a05a709d4494e53b423111b114c28c1abb2))

## [0.4.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.2...v0.4.3) (2026-08-05)


### Bug Fixes

* **release:** bundle solutions-ui v3.68.2 ([10e1dd8](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/10e1dd82333eccbc07c0e4d8c573e0fed595831e))

## [0.4.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.1...v0.4.2) (2026-08-05)


### Bug Fixes

* **release:** bundle solutions-ui v3.68.1 ([c4bc8f2](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c4bc8f2e34c12983a220216f3ae55143a2dfad87))

## [0.4.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.4.0...v0.4.1) (2026-08-04)


### Bug Fixes

* **release:** build platform-specific desktop UI ([6ae0ac5](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/6ae0ac53749dbf08446a9e33713d9b7dd11a3ebe))

# [0.4.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.8...v0.4.0) (2026-08-04)


### Bug Fixes

* **deps:** resolve desktop toolchain advisories ([3385853](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/33858530a78fe7254200ab7d1f3e9dd7df1afccb))
* **release:** bundle solutions-ui v3.68.0 ([735c872](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/735c8723a1b3819f57dc5fb1438132ab49e5f5d5))


### Features

* **desktop:** integrate native window chrome ([dfc03fa](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/dfc03fafa37506e546c325c744e91de2c1758ee0))

## [0.3.8](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.7...v0.3.8) (2026-07-29)


### Bug Fixes

* **release:** bundle solutions-ui v3.64.1 ([#32](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/32)) ([2c67d06](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2c67d06b4baa5e0464db21865a38837332f6b797))

## [0.3.7](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.6...v0.3.7) (2026-07-16)


### Bug Fixes

* **release:** bundle solutions-ui v3.52.2 ([2cea0b6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2cea0b64c042581b79a9b4b97a4e0f1f4114bc1e))
* **release:** fix/desktop-v0-3-7-solutions-ui-v3-52-2 ([aa66ae6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/aa66ae61abe99afd75a3e049fd7c3a6a4b802d7a))

## [0.3.6](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.5...v0.3.6) (2026-07-15)


### Bug Fixes

* **release:** bundle solutions-ui v3.51.0 ([698a6b9](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/698a6b9f4c4df34eeb32603ca44fdda954b5c61b))

## [0.3.5](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.4...v0.3.5) (2026-07-14)


### Bug Fixes

* **release:** bundle solutions-ui v3.50.2 ([c6799d6](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/c6799d63bcdb067650daa7fc19baa64da5aa97fd))

## [0.3.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.3...v0.3.4) (2026-07-14)


### Bug Fixes

* **auth:** enforce desktop UI contract ([f364ecd](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f364ecd2dc19379da16439c46be66d5815154b08))
* **release:** constrain UI contract paths ([4c24116](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4c241167ef0c77e744872b165cc300188f91b419))

## [0.3.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.2...v0.3.3) (2026-07-13)


### Bug Fixes

* **auth:** clarify callback close fallback ([3918583](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/3918583ed103211027adb1efb4ef07912b4db1ff))
* **auth:** close callback tab after handoff ([dc2de2d](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/dc2de2d215fc213cb5d1e472dd1b1b1e05a61d29))
* **auth:** delay callback tab close ([4aedc18](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/4aedc18d2698a080deba6f94608b6f015ffd02b1))
* **auth:** recover desktop callback handoff ([f54c8ab](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f54c8ab4e57f4b5047fe999d52268b832cc7bf69))

## [0.3.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.1...v0.3.2) (2026-07-12)


### Bug Fixes

* harden desktop auth callback handoff ([f72b492](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f72b4928b18f25697fc067130624a50ab36b210f))

## [0.3.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.3.0...v0.3.1) (2026-07-11)


### Bug Fixes

* ad-hoc sign macOS release bundle ([#17](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/17)) ([2b322c3](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/2b322c306b3ca94ff91c30b5b8a4d8ac5a31b836))

# [0.3.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.9...v0.3.0) (2026-07-11)


### Bug Fixes

* **build:** bind desktop UI checkout ([6846bf5](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/6846bf517d234c2886171b520376a33a71fb4be3))
* **release:** publish desktop after main merges ([4142576](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/414257635dc25d014bb2695d29719e3e651dfb19))
* **release:** publish production assets only ([21fea45](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/21fea45923821cd923870d9aa8f6d265b7083f26))
* **release:** restore pinned UI ref ([079b1cf](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/079b1cfffdc68cff086f714d5be32a2a159bf8da))
* **security:** resolve CodeQL path findings ([f8e1a64](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/f8e1a64c875186340abe271ac0ea0cb708c8d465))
* **updater:** add request timeouts ([b0d054a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b0d054a4fab322c525d8dd473e07838e3762a3a2))


### Features

* add desktop update availability checks ([a681378](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/a6813781360091675dde498de73df971478058a5))
* add in-app auto-update via Tauri updater ([ba4e92a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/ba4e92a3bb8d9f0da982ff3f72351c321dc87033))
* **auth:** polish callback handoff page ([b920121](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/b9201210da94b947b08620e9066135be889b2ac9))
* **updater:** gate native desktop updates ([7010025](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/7010025225109084434dc3a1e45b18c9c73fac76))

## [0.2.9](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.8...v0.2.9) (2026-07-09)


### Bug Fixes

* recover desktop auth callback handoff ([40bf36a](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/40bf36ad94ad6327c44d2699b43b637b61fda394))

## [0.2.8](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.7...v0.2.8) (2026-07-09)


### Bug Fixes

* pin desktop to recovered auth callback UI ([e7c3f10](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e7c3f1051e4a3fc353c14aa6feb3999cfac3a40a))

## [0.2.7](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.6...v0.2.7) (2026-07-08)


### Bug Fixes

* pin desktop to restored auth transaction UI ([0e3380f](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/0e3380f87dcce55f5759cc78f9a281754ae247d4))

## [0.2.6](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.5...v0.2.6) (2026-07-08)


### Bug Fixes

* ship desktop auth bootstrap recovery ([9ae0227](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/9ae02270750de81bf0d3fa591b49c3c0ecc50df5))

## [0.2.5](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.4...v0.2.5) (2026-07-08)


### Bug Fixes

* complete desktop Auth0 sign-in flow on Windows ([dbfe762](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/dbfe762cd0129f3f9cf0fc668985424af2f603fc))
* restrict desktop auth callback and webview to trusted origins ([e7d2884](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/e7d28848da9aa30036c3094f161715f2fc12d512))

## [0.2.4](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.3...v0.2.4) (2026-06-15)


### Bug Fixes

* open Auth0 URLs safely on Windows ([#6](https://github.com/Ardor-Cerebrum/ardor-desktop/issues/6)) ([67c86ae](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/67c86ae9ff3ba908b293ec616b6dfdb7a3254e58))

## [0.2.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.2...v0.2.3) (2026-06-15)

## [0.2.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.1...v0.2.2) (2026-06-15)

## [0.2.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.2.0...v0.2.1) (2026-06-15)

# [0.2.0](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.1.3...v0.2.0) (2026-06-15)


### Features

* add desktop sentry telemetry config ([059eb53](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/059eb531f295ea7f06662ff3fa977edcc830e0af))

## [0.1.3](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.1.2...v0.1.3) (2026-06-14)

## [0.1.2](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.1.1...v0.1.2) (2026-06-14)

## [0.1.1](https://github.com/Ardor-Cerebrum/ardor-desktop/compare/v0.1.0...v0.1.1) (2026-06-14)


### Bug Fixes

* use white app icon background ([1909a96](https://github.com/Ardor-Cerebrum/ardor-desktop/commit/1909a96de05c897c79364af0555170e29a9fc350))
