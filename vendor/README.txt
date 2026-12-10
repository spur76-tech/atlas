이 폴더의 라이브러리는 학교 방화벽에서 외부 CDN이 막혀도 사이트가 열리도록 저장소 안에 함께 둔 사본입니다.
(Copies kept in the repository so the site still works when school firewalls block external CDNs.)

- three.min.js, GLTFLoader.js : three.js r128 (MIT License, three-LICENSE.txt)
- draco_decoder.js            : Google Draco decoder, three.js r128 배포본 (Apache License 2.0)

index.html의 integrity 값은 원래 CDN 파일과 같은 해시이므로, 파일을 바꾸면 integrity도 함께 바꿔야 합니다.
- draco_wasm_wrapper.js, draco_decoder.wasm : Draco WebAssembly 해독기 (Apache License 2.0). 기본으로 이것을 쓰고, WebAssembly가 안 되는 브라우저에서만 draco_decoder.js(asm.js)를 불러온다. 이 사이트 측정에서 모델 해독이 약 2~4배 빨랐다.
