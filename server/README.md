# 책일기의 책 찾기 서버

앱이 보낸 바코드 번호(ISBN)를 예스24 Open API에 대신 물어보고, 앱에 필요한 것만 줄여서 돌려줍니다. 키는 서버에만 있고 앱에는 없습니다.
물어본 내용은 기록하지도 저장하지도 않습니다. Cloudflare Workers 무료 플랜(하루 10만 요청)에서 돌아갑니다.

- `GET /v1/book/<ISBN13>`: 책 한 권 (앱의 User-Agent만)
- `GET /health`: 켜져 있는지, 키가 있는지
- `PUT /key`: 예스24 키 받기. 깃허브가 서명한 신분증(OIDC)으로 이 저장소의 `server.yml`인지 확인하고, 아니면 거절

## 올리기

키 두 가지가 서로 다른 저장소의 secret에 있어서 두 걸음입니다. 깃허브는 넣은 secret을 다시 보여 주지 않으므로 옮기지 않고 그대로 씁니다.

1. **서버 올리기**: Cloudflare 권한(`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)은 `Moku143/purrcast`에 있음. 아래 `deploy-from-purrcast.yml`을 그 저장소의
   `book-server-run` 가지에 `.github/workflows/book-server.yml`로 넣어 밀면(그 파일 하나만 있는 가지) 이 폴더를 받아 시험하고 올림. 끝나면 가지는 지워도 됨.
2. **키 건네주기**: 이 저장소의 Actions → **Book server** → Run workflow, `url`에 1번에서 나온 주소. `YES24_API_KEY`가 서버로 바로 가고, 책 네 권을 물어봐 확인함.

서버 코드만 고쳤으면 1번만. 키를 바꿨으면 2번만.
