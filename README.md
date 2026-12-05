# 코롱이 산책

습관 하나 할 때마다 코롱이가 한 걸음씩 걷는 습관 기록. https://dungsk.github.io/kolong-walk/
홈은 [코롱이 평원](https://dungsk.github.io/kolong/). 기록은 각자의 구글 드라이브 `코롱이 산책` 폴더에만 저장된다.

## 실행

```
cd C:/dev/korong-serve && py -m http.server 8773   # http://localhost:8773/kolong-walk/
npm test
```

배포 전에 `sw.js`의 `CACHE` 버전을 올린다.

## 구조

```
js/config.js   드라이브 폴더, 컬렉션(habits 한 파일, checks 월별 파일), 추천 습관
js/core.js     순수 로직: 날짜, 연속 기록, 진행률, 코롱이 대사, 병합 규칙  <- tests/
js/walk.js     산책 화면: 길, 습관 체크, 이번 주, 습관 편집, 뼈다귀
js/app.js      시작 (shell.js에 화면을 끼운다)
js/shell.js  js/store.js  js/drive.js  js/ui.js  js/bones.js  css/base.css   공통 파일 (코롱이 앱마다 같은 사본)
```

## 규칙

- 하루 진행률 = 체크한 습관 / 지금 있는 습관. 코롱이는 길의 그만큼 지점에 선다. 다 하면 하트.
- 체크는 오늘부터 6일 전까지 고칠 수 있다. 빠진 습관의 지난 체크는 지우지 않는다(다시 넣으면 이어진다는 보장은 없음: 새 id).
- 평원 뼈다귀: 오늘 체크한 습관마다 10, 전부 하면 30 더. 같은 날 같은 습관은 한 번만.
- 원칙은 코롱이 노트 README와 같다: 단순하게, 수술하듯, 계산은 core.js에서 테스트로.
