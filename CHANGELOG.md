# Changelog

## [22.1.0](https://github.com/nigrosimone/ng-lock/compare/v22.0.0...v22.1.0) (2026-12-09)

### 🚀 Features

- count HTTP requests per lock, functional interceptor, lock strategies, app-wide options ([8a67c41](https://github.com/nigrosimone/ng-lock/commit/8a67c418c99351bd7f0e27a30e6f5d16fd60bb50))

### 🐛 Bug Fixes

- raise the rxjs peer dependency to 7.4.0 ([5cdfde2](https://github.com/nigrosimone/ng-lock/commit/5cdfde2e3b044db2c4984cd129d4f7d144f28fdd))

### 📝 Documentation

- show the new features in the demo app and the StackBlitz example ([881afc0](https://github.com/nigrosimone/ng-lock/commit/881afc05b0c7a704688ad9dc858a4ad1cfd217b0))

### ✅ Tests

- drop an unnecessary type assertion ([5ddd72b](https://github.com/nigrosimone/ng-lock/commit/5ddd72b653ce8909e49e9cb0139e75d1a29f453b))

### 🤖 CI

- check the built package against the minimum supported Angular ([0506bd1](https://github.com/nigrosimone/ng-lock/commit/0506bd18f8fd5057dd0d0e87e3a098dc8c0fa7a4))

### 💄 Style

- run prettier over the stackblitz example ([2fa9101](https://github.com/nigrosimone/ng-lock/commit/2fa9101486578fc72a2f02eb5607ec37f04936f1))

### 🧹 Chores

- take lint-staged 17 ([9d9f2cb](https://github.com/nigrosimone/ng-lock/commit/9d9f2cb8e26ad809a39cc9157ef9b0713b9634b4))
- format and lint on commit and push, with husky ([7af5601](https://github.com/nigrosimone/ng-lock/commit/7af5601df356f475a74c4578960d5bc46f252191))
- better example ([976e592](https://github.com/nigrosimone/ng-lock/commit/976e5924ade6aa1244ca896953d6c98813bf150d))

**Full Changelog**: https://github.com/nigrosimone/ng-lock/compare/v22.0.0...v22.1.0

## 22.0.0 (2026-07-26)

### 🚀 Features

- angular 20 ([4b4e629](https://github.com/nigrosimone/ng-lock/commit/4b4e629ef65d302be7c7ee4ed53c7d4868e2900d))
- angular 19 ([465758d](https://github.com/nigrosimone/ng-lock/commit/465758da515d2b23303ef5c41daf3bc657275573))
- standalone ([f51faac](https://github.com/nigrosimone/ng-lock/commit/f51faac5b792943380c900bac2e355c270549769))
- standalone ([bf9aeb9](https://github.com/nigrosimone/ng-lock/commit/bf9aeb9b87cf4ea757f54fcbde5195be2715f5ec))
- standalone ([beeb113](https://github.com/nigrosimone/ng-lock/commit/beeb1137d10b37facc87198a18023237a87d4315))
- directive ([76c1e86](https://github.com/nigrosimone/ng-lock/commit/76c1e865fd525988548ad59c83a623fd4d56177d))
- directive ([0dd1583](https://github.com/nigrosimone/ng-lock/commit/0dd1583a9307844db00bb3401b45e540aedd662d))
- signal/observable ([abc9853](https://github.com/nigrosimone/ng-lock/commit/abc9853f27b004ae284a2f9ce2a54f67033d87fa))
- unlockOnObservableChanges ([55f3d0e](https://github.com/nigrosimone/ng-lock/commit/55f3d0e1ff35393320e0ba10fe5f94d4c587c724))
- promise auto detect ([6ff5ef7](https://github.com/nigrosimone/ng-lock/commit/6ff5ef7dc61b1415b5e263aec997c5f1d0ca7fd0))
- ngLockFinalize ([672be0a](https://github.com/nigrosimone/ng-lock/commit/672be0a89e05d1f8738b7585589b2b319f8c935d))
- http interceptor ([29d5da3](https://github.com/nigrosimone/ng-lock/commit/29d5da3837ab1e86b94ee9f03c216f0ab2d68850))

### 🐛 Bug Fixes

- stop the interceptor unlocking the default context ([bf058cc](https://github.com/nigrosimone/ng-lock/commit/bf058cc76c0a0b381fe3f51dc02c89be2e32cb8a))
- forward observable notifications unchanged when unlocking ([94ef8eb](https://github.com/nigrosimone/ng-lock/commit/94ef8eb5b23d3b5cf42f1e1e01085829433c5d38))
- unlock only locked methods ([bd7bd7c](https://github.com/nigrosimone/ng-lock/commit/bd7bd7c1680145d10ac3f4dbf38839c0a40f9ec4))
- test ([cd48ff9](https://github.com/nigrosimone/ng-lock/commit/cd48ff9897c4d356f0aca9d88773d8d586c34c02))
- test ([f3d4c0e](https://github.com/nigrosimone/ng-lock/commit/f3d4c0e5a3a3bfd1bf7cd5f930472903d7ae7c07))
- leak ([ba56f60](https://github.com/nigrosimone/ng-lock/commit/ba56f60dfc7ea63c099cf9f79d31344fe428c90e))
- timeout + max call ([f451626](https://github.com/nigrosimone/ng-lock/commit/f451626d5a14273a76dc60415d5879ed20ed0049))
- ngUnlockAll ([cffc972](https://github.com/nigrosimone/ng-lock/commit/cffc9725d5636ef03086bad059b9166ec7fc9760))
- obs ([20924a0](https://github.com/nigrosimone/ng-lock/commit/20924a039e445067d852e60ac9eb36d848c72773))
- typo ([50d38fb](https://github.com/nigrosimone/ng-lock/commit/50d38fb433e7e02eeb36f54eebe5362de847e161))
- rxjs ([8bd48c6](https://github.com/nigrosimone/ng-lock/commit/8bd48c6378d7ff8739f6198fa87d45811c598a7f))
- rxjs operator ([a6c76fa](https://github.com/nigrosimone/ng-lock/commit/a6c76fa341cbb6b40cfb5d02b943c47e5d6b9728))
- circular depencies ([e454116](https://github.com/nigrosimone/ng-lock/commit/e454116e9b2746bd613648c0b9eb2cb9a7e15b9f))

### ♻️ Refactoring

- inject the directive dependencies and correct the peer range ([4d5b184](https://github.com/nigrosimone/ng-lock/commit/4d5b18452d3dc6ef5ccb4d675f64335ba4276d4d))

### 📝 Documentation

- replace the StackBlitz demo with a runnable example in-repo ([bfb23f6](https://github.com/nigrosimone/ng-lock/commit/bfb23f6b3f6753a95f0e6bc1f12fc8a8c232735e))
- fix ([6433771](https://github.com/nigrosimone/ng-lock/commit/6433771a207fdac72f62ea6a610be05995e8f143))
- standalone ([694e169](https://github.com/nigrosimone/ng-lock/commit/694e1699a34d4177c564e0a0ebb062308454e000))
- improve ([37cf779](https://github.com/nigrosimone/ng-lock/commit/37cf779feba3e8a5b789f80a713594822a3b6b39))
- improve ([f788e0d](https://github.com/nigrosimone/ng-lock/commit/f788e0d0298e99ab43dfc36863b4e52ea0ff8014))
- improve ([555c0ab](https://github.com/nigrosimone/ng-lock/commit/555c0abbecfd8ebb747fbe13eaec856d4f68ecfd))
- improve ([2bfbe98](https://github.com/nigrosimone/ng-lock/commit/2bfbe98ea0321b3f45b2e91614f063ade949a94c))
- improve ([ee24f6a](https://github.com/nigrosimone/ng-lock/commit/ee24f6afc1250301274e35f830b010808d18b314))
- improve ([7efb262](https://github.com/nigrosimone/ng-lock/commit/7efb2621add7e7e4c4e91bb6c1822f571e394997))
- fix ([c1ed8e3](https://github.com/nigrosimone/ng-lock/commit/c1ed8e3caa59f6712fd664174a12aa5f53e51df1))
- better read me ([bdfc337](https://github.com/nigrosimone/ng-lock/commit/bdfc337185f491dc25d5497b04c78593cb59bd66))
- improve ([e3f4b41](https://github.com/nigrosimone/ng-lock/commit/e3f4b41409bf3072a14fad63b0eda3f8866c2c2b))
- improve ([6b57eb9](https://github.com/nigrosimone/ng-lock/commit/6b57eb9d085c36fba8163d5c2a5647bce7901c88))
- improve ([169801c](https://github.com/nigrosimone/ng-lock/commit/169801c389e51581a29686ac62f93b43c747f883))
- signal/observable ([8e58673](https://github.com/nigrosimone/ng-lock/commit/8e586738663021fcc02a2f9ee81b7d9d25d40f3b))
- async ([de79ec1](https://github.com/nigrosimone/ng-lock/commit/de79ec171006538dfd59d0f828aaa053d9bcca0d))
- ngLockFinalize ([f5af57d](https://github.com/nigrosimone/ng-lock/commit/f5af57d1ff8b4323cf6d1faa00ffd832884a3fb6))

### ✅ Tests

- split the suite by unit and cover what was untested ([aab4b44](https://github.com/nigrosimone/ng-lock/commit/aab4b44a71b2b36f61cb2192394653c2c73f2ba9))

### 🤖 CI

- let an explicit release version match the manifest, and bump the actions to v7 ([baf37a5](https://github.com/nigrosimone/ng-lock/commit/baf37a5d949b6ff477380dbc4ff54433459e73bd))
- add the GitHub Actions build and release workflows ([352f775](https://github.com/nigrosimone/ng-lock/commit/352f775f4753a63f9f0fdb176d4d402e8ecc8783))

### 🧹 Chores

- modernise the ESLint flat config and add Prettier ([cd0a1d5](https://github.com/nigrosimone/ng-lock/commit/cd0a1d51dc77365f05c330ceb47cdecaa9f5f6df))
- replace Karma and Jasmine with Vitest ([2237cea](https://github.com/nigrosimone/ng-lock/commit/2237ceaed886af5f271396fb4b3465f97ac29f9b))
- upgrade the workspace to Angular 22 ([6f62695](https://github.com/nigrosimone/ng-lock/commit/6f62695a937ca423def6816d53a3d4645ad54090))
- update version to 20.0.1 in package.json ([452d13e](https://github.com/nigrosimone/ng-lock/commit/452d13e56e0fee9515af30642ca42daf23ab08a3))
- better example ([91a15fa](https://github.com/nigrosimone/ng-lock/commit/91a15fa57f5762c5349ef921962c089dbd47ec3c))
- better ts ([956b934](https://github.com/nigrosimone/ng-lock/commit/956b934a9ec0267cae354d3b1fe270d77ff2813e))
- better ts ([f806203](https://github.com/nigrosimone/ng-lock/commit/f80620302f0a24e54a540469cf13243bb6a121b8))
- better ts ([4b74ca1](https://github.com/nigrosimone/ng-lock/commit/4b74ca1d1f177b338e7572be38625d460d00e81a))
- better ts ([90f263d](https://github.com/nigrosimone/ng-lock/commit/90f263df18619656bbcccd7707241d6740b2d57d))
- better docs ([a583f1d](https://github.com/nigrosimone/ng-lock/commit/a583f1d6c0c2748585e0f107fdbec541054b8ea0))
- better lint ([b16ddfa](https://github.com/nigrosimone/ng-lock/commit/b16ddfad864404edec3cb9f16799b5d4da5a556e))
- better project organization ([6e19f07](https://github.com/nigrosimone/ng-lock/commit/6e19f07318f07b4a82f0729c7cfe25434db07c81))
- centralized logic ([99a2a38](https://github.com/nigrosimone/ng-lock/commit/99a2a38a6660e4a86590c01a7549f9db66f1064c))
- centralized logic ([0dc411a](https://github.com/nigrosimone/ng-lock/commit/0dc411a84bd6c9fd2a72bb0f05964b8cdc172d21))
- set attribute disabled ([0715221](https://github.com/nigrosimone/ng-lock/commit/07152217d5e658d78432c3e9800b302d5bda8313))
- better eslint js docs ([e5acfc5](https://github.com/nigrosimone/ng-lock/commit/e5acfc5ce99870046da8d28e1905671ec20f2382))
- add promise test ([2a67aff](https://github.com/nigrosimone/ng-lock/commit/2a67aff351441d06d657672efac4474a24739c42))
- better test description ([aa5cda0](https://github.com/nigrosimone/ng-lock/commit/aa5cda05c3fe5b779480dbc1db555956cc5f17a2))
- better assign props ([fa58fe5](https://github.com/nigrosimone/ng-lock/commit/fa58fe5a54e6b5c9659aeae37472ee4d39a9e232))
- better log ([94706a2](https://github.com/nigrosimone/ng-lock/commit/94706a2b5aa9b41620789c79f25eeeae9e9f4afe))

### 📌 Other changes

- Update README.md ([7aadc8e](https://github.com/nigrosimone/ng-lock/commit/7aadc8e338cc84a8bde6e27b09e6ed3ddc6c02c1))
- 20.0.1 ([82e09b5](https://github.com/nigrosimone/ng-lock/commit/82e09b55732a069edeb5064d5f47064585b70e2a))
- 19.0.1 ([d508135](https://github.com/nigrosimone/ng-lock/commit/d5081357e645bb9d0e3a34c56669a46d771db476))
- 19.0.1 ([0eeac6a](https://github.com/nigrosimone/ng-lock/commit/0eeac6a8ba8efa4ab22a8539e44052c5015e1e2f))
- Update README.md ([0861edd](https://github.com/nigrosimone/ng-lock/commit/0861eddaee21a66e5e25177a6cb316a502c435a8))
- 18.0.15 ([bebe3a4](https://github.com/nigrosimone/ng-lock/commit/bebe3a4cfdb663104f25b2ebaf8db47c6d6ebac3))
- 18.0.15 ([2bc0ba8](https://github.com/nigrosimone/ng-lock/commit/2bc0ba873ebcd0fbbf2d3b9d298472a6e2e469d6))
- fix ([5447043](https://github.com/nigrosimone/ng-lock/commit/5447043a2b8a52344fe02f293fdb812eda876c43))
- docs ([e3a9738](https://github.com/nigrosimone/ng-lock/commit/e3a97385442e9bcafa73b5378faef2a863a0d1d0))
- 18.0.14 ([2247151](https://github.com/nigrosimone/ng-lock/commit/224715182bc965fa01abc6591f4a2fac5d46a029))
- 18.0.14 ([37e04f1](https://github.com/nigrosimone/ng-lock/commit/37e04f14107ffaea2a6b0c94190b6ed205023b1d))
- 18.0.13 ([9eeadf4](https://github.com/nigrosimone/ng-lock/commit/9eeadf4cc1d241fae5791acc8fd180444d586662))
- 18.0.13 ([d378dd1](https://github.com/nigrosimone/ng-lock/commit/d378dd18e099a7f6a4fb5079f189210e06595c83))
- 18.0.12 ([e9d8add](https://github.com/nigrosimone/ng-lock/commit/e9d8add00afa77f88d72cd94dc37e2ddee70b6c0))
- 18.0.12 ([672d879](https://github.com/nigrosimone/ng-lock/commit/672d879a9365389895e3a2e86faff89bf1169e4e))
- 18.0.11 ([d141f12](https://github.com/nigrosimone/ng-lock/commit/d141f123d73502fa543f60be8d880bb2c3031428))
- 18.0.11 ([3a6ebe3](https://github.com/nigrosimone/ng-lock/commit/3a6ebe338e6e1d36fca60999598960765fe5077f))
- 18.0.10 ([5257ba4](https://github.com/nigrosimone/ng-lock/commit/5257ba428167f2cdfa33dabd297484304b9b2d48))
- 18.0.10 ([6422ea7](https://github.com/nigrosimone/ng-lock/commit/6422ea7e7b4d50255dbf873aa8c0f778bc196c3e))
- 18.0.9 ([b684805](https://github.com/nigrosimone/ng-lock/commit/b684805fa6b4d9d9a3de9c508cffd33a09b63935))
- 18.0.9 ([c9b465a](https://github.com/nigrosimone/ng-lock/commit/c9b465a3d8adf7887d63c6f74516c41a26a2adcd))
- 18.0.8 ([607fed2](https://github.com/nigrosimone/ng-lock/commit/607fed22da864a79ab434b7cc688810364123982))
- 18.0.8 ([86edb47](https://github.com/nigrosimone/ng-lock/commit/86edb4791c5f1cdcb9fb36f137de3e32d50ead0a))
- 18.0.7 ([b851cad](https://github.com/nigrosimone/ng-lock/commit/b851cadaeb853563b35ea5ae2d45e73eec277d7c))
- 18.0.7 ([bed9415](https://github.com/nigrosimone/ng-lock/commit/bed9415fa72ffd7fedc7d8214e2f246275a7c164))
- 18.0.6 ([018f650](https://github.com/nigrosimone/ng-lock/commit/018f6502aaa5f4dd74499938130196df68c0a1e1))
- 18.0.6 ([50c8dd5](https://github.com/nigrosimone/ng-lock/commit/50c8dd5becc2c411e404fbcb7172cd76a6c4f830))
- 18.0.5 ([9ef9e66](https://github.com/nigrosimone/ng-lock/commit/9ef9e661d5add8dbdd00c548b072cb296a40457b))
- 18.0.5 ([4275a0e](https://github.com/nigrosimone/ng-lock/commit/4275a0e9b4af3efb5bde1bc3b979aec701bffabc))
- 18.0.4 ([38ce0c9](https://github.com/nigrosimone/ng-lock/commit/38ce0c950cb9665cc7350fad3572715373b4d6ea))
- 18.0.4 ([0c1c2e2](https://github.com/nigrosimone/ng-lock/commit/0c1c2e244c71beae510c3e96052c8f47a9670d4b))
- 18.0.3 ([ec89c9f](https://github.com/nigrosimone/ng-lock/commit/ec89c9fc3e3f91d0f744adc7108b6c4bd0be62c6))
- 18.0.3 ([529b007](https://github.com/nigrosimone/ng-lock/commit/529b007486cfac1c4728f5ccd131ee12dc9ae5e8))
- up ([fdf427a](https://github.com/nigrosimone/ng-lock/commit/fdf427a95666a8ccd6385b50e7ade446adf464f5))
- 18.0.2 ([5f08be7](https://github.com/nigrosimone/ng-lock/commit/5f08be79e7dc4b9fc973c4416b4072804b4dbcad))
- 18.0.1 ([7c4239c](https://github.com/nigrosimone/ng-lock/commit/7c4239c08631e2fc268d9f8545c40c94c95fdbad))
- 18.0.1 ([112a238](https://github.com/nigrosimone/ng-lock/commit/112a238d91dfde512bedb7361cd90f7b8fa94c73))
- Angular 18 ([fe2e04c](https://github.com/nigrosimone/ng-lock/commit/fe2e04cd7e1e743c28a38114def3717606c9278b))
- 17.0.1 ([f26daa7](https://github.com/nigrosimone/ng-lock/commit/f26daa76846796e952f337130214e20b39128f73))
- 17.0.1 ([f2b5e75](https://github.com/nigrosimone/ng-lock/commit/f2b5e754d90e18915380916a7b3b60c286031828))
- Angular 15 ([8c8d8b4](https://github.com/nigrosimone/ng-lock/commit/8c8d8b49ac4b0fc6ce1ea98ef63488e59e05492c))
- 16.0.1 ([184b2b2](https://github.com/nigrosimone/ng-lock/commit/184b2b2d90197c44d205f8591c6cde40f6969928))
- 16.0.1 ([e10cb02](https://github.com/nigrosimone/ng-lock/commit/e10cb02d57f62e092da218de8ea8b373ca345c12))
- Angular 16 ([67e2561](https://github.com/nigrosimone/ng-lock/commit/67e2561b09d075fb31b71022956b9c1b27e43c71))
- lint fix ([e3bd050](https://github.com/nigrosimone/ng-lock/commit/e3bd050b08332c0ebea572b60a4c1a0aab88fb99))
- 15.0.1 ([f215e8f](https://github.com/nigrosimone/ng-lock/commit/f215e8f89424e946e3abb6047f5b4018b5a5f35e))
- 15.0.1 ([ee2b026](https://github.com/nigrosimone/ng-lock/commit/ee2b026ef4b97450ab7404b0d164cf1893468d69))
- Angular 15 ([d92694a](https://github.com/nigrosimone/ng-lock/commit/d92694a292ce5682804340b560c4dfafcdeee513))
- add css ([06a466f](https://github.com/nigrosimone/ng-lock/commit/06a466f2ec6aa86d61361ed0bf6c8c5633dc9fd7))
- Create FUNDING.yml ([9b59f49](https://github.com/nigrosimone/ng-lock/commit/9b59f495fe98749743ba71e91f92dda82df48f07))
- 14.0.1 ([5c99496](https://github.com/nigrosimone/ng-lock/commit/5c994966be83fe0a839e08e0feb8005c94feb8d9))
- 14.0.1 ([df22c08](https://github.com/nigrosimone/ng-lock/commit/df22c0805d3c1f62af0cc04732cbc730f67259f9))
- Angular 14 ([0e4c5da](https://github.com/nigrosimone/ng-lock/commit/0e4c5daacc9fbc515fc25134581a5598db582d1e))
- 13.0.2 ([b4a5b0a](https://github.com/nigrosimone/ng-lock/commit/b4a5b0a6be616cae9e715601e3bba6b2a9c9b901))
- 13.0.2 ([0f533e6](https://github.com/nigrosimone/ng-lock/commit/0f533e6abb47c4837977a609ed4d8ed96bbf1d9f))
- update deps ([66fd0d6](https://github.com/nigrosimone/ng-lock/commit/66fd0d62c622723f9cec35d7cbf866e5711bffc1))
- fix karma ([cf06a77](https://github.com/nigrosimone/ng-lock/commit/cf06a77963d1a8dea52ce6013c073eddc8492f04))
- 13.0.1 ([bf168ae](https://github.com/nigrosimone/ng-lock/commit/bf168aee65f6bba419d46f9665bc3d19a04116f4))
- 13.0.1 ([f51e918](https://github.com/nigrosimone/ng-lock/commit/f51e918b0bbf8b26747443a18d030f8032e25402))
- Angular 13 ([965e67b](https://github.com/nigrosimone/ng-lock/commit/965e67b0e39a715438233c7a9a3887b05f93a0d1))
- 1.0.6 ([0934abb](https://github.com/nigrosimone/ng-lock/commit/0934abbdf7533f4fc1f9264ddfd7860b5dac373b))
- 1.0.6 ([fc322f1](https://github.com/nigrosimone/ng-lock/commit/fc322f11130fb26e1c51eb2ecf4923f540ec951f))
- Improve docs and coverage ([a83922e](https://github.com/nigrosimone/ng-lock/commit/a83922ee622fd47d64fd346127acc8c2c233ab6b))
- Add ngUnlockAll ([f233b59](https://github.com/nigrosimone/ng-lock/commit/f233b596558f5d2e87fd9c974599049d3305eb24))
- Add test ([9bbb2d6](https://github.com/nigrosimone/ng-lock/commit/9bbb2d672bc14facd97fb1306b96d37eea2bdc38))
- 1.0.5 ([5e6f621](https://github.com/nigrosimone/ng-lock/commit/5e6f621955c2305b4069dd607246f64f11e7c6ed))
- 1.0.5 ([32e2e70](https://github.com/nigrosimone/ng-lock/commit/32e2e703d69f836bc68dd8600ccc240840fba874))
- Improve docs ([52acb00](https://github.com/nigrosimone/ng-lock/commit/52acb00a65cc1181af41b2bf52912efb45d60c18))
- add ngIsLock ([88e3ec9](https://github.com/nigrosimone/ng-lock/commit/88e3ec9911f74eedb0d7eadeba7351dd2515352a))
- improve readme ([292e600](https://github.com/nigrosimone/ng-lock/commit/292e60011be9c5b571dd796945e509ea019b62c9))
- Improve readme ([bc7029c](https://github.com/nigrosimone/ng-lock/commit/bc7029cfeb74bb486faa045789c2bf4346ad379f))
- 1.0.4 ([151d538](https://github.com/nigrosimone/ng-lock/commit/151d5382dc2263a88eed980ccf11fddd8baf91e2))
- 1.0.4 ([436829d](https://github.com/nigrosimone/ng-lock/commit/436829d696d8e17ec3bd5d0fcf865986ec115e57))
- curretTarget ([c4a1b20](https://github.com/nigrosimone/ng-lock/commit/c4a1b204bbcaed3fbf4c63ff71d07b0bc76e00fd))
- 1 1.0.3 ([812ce86](https://github.com/nigrosimone/ng-lock/commit/812ce86db1f74732e85985a76846a3336f6126aa))
- 1.0.3 ([f512c93](https://github.com/nigrosimone/ng-lock/commit/f512c93b43de663872700ffc474beed978eeccbc))
- fix typo ([fda6705](https://github.com/nigrosimone/ng-lock/commit/fda67054376227e12bc83135535cba955391bd72))
- fortat docs ([c195470](https://github.com/nigrosimone/ng-lock/commit/c1954701c983124be042b296d62eb85ffbe3ea10))
- add test ([b511b8d](https://github.com/nigrosimone/ng-lock/commit/b511b8de94d9b3a783765fe0bc118d54e6d72a64))
- 1.0.2 ([4b2cefe](https://github.com/nigrosimone/ng-lock/commit/4b2cefe95bd29c8a3830bf39501da7b3f5113d1a))
- 1.0.2 ([3747447](https://github.com/nigrosimone/ng-lock/commit/37474477b767e319380046d88ba5f3f27b179f6e))
- Add test ([d83a1c7](https://github.com/nigrosimone/ng-lock/commit/d83a1c7cfb2d6eedef37c23542120883836e7630))
- Add more test ([68f7222](https://github.com/nigrosimone/ng-lock/commit/68f722258528cb3b1f0205d7b93e486f95153f34))
- coverage ([7c7d785](https://github.com/nigrosimone/ng-lock/commit/7c7d78582d60bd0b66bd40a36f819742078e5579))
- test timer ([7e80ddb](https://github.com/nigrosimone/ng-lock/commit/7e80ddba8ce8e24521820f9c85979927369a5ae2))
- first release ([29919ee](https://github.com/nigrosimone/ng-lock/commit/29919eee3e2d9b64a757c402b4dce73bfe8e6fea))
- 1.0.1 ([d4139a8](https://github.com/nigrosimone/ng-lock/commit/d4139a85b9f7f9d9626025133a3e6a999b68b690))
- Add more test ([d589d7e](https://github.com/nigrosimone/ng-lock/commit/d589d7e208f9ca6b27883c5f7d4d4f47846768b9))
- Add test ([adcb7b6](https://github.com/nigrosimone/ng-lock/commit/adcb7b66f12e5d3827822cf54fa0f173b2f80734))
- up ([a256001](https://github.com/nigrosimone/ng-lock/commit/a25600130f338afd78b2050af45e2adaa6688e3f))
- first commit ([16ab2e7](https://github.com/nigrosimone/ng-lock/commit/16ab2e7ae6d073021ee5e5f09e3426fde295348f))
- Initial commit ([9576564](https://github.com/nigrosimone/ng-lock/commit/957656438143888428b9be536ad7328a253db9e4))

**Full Changelog**: https://github.com/nigrosimone/ng-lock/commits/v22.0.0
