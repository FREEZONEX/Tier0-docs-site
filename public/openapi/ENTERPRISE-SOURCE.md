# Enterprise OpenAPI snapshot

`tier0-enterprise-v2.en.json` and `tier0-enterprise-v2.zh-cn.json` are copies of the public OpenAPI v2 contracts in `FREEZONEX/Tier0-Enterprise-New`, branch `dev3.0`, commit `9b615d051b411d5a26d55457aea5883576b00654`:

- `backend/http/openapi/v2/uns.en.json` → English
- `backend/http/openapi/v2/uns.json` → Chinese

Both files declare contract version `4.0.0` and 173 operations. Refresh both snapshots together when the Enterprise contract changes. The live Enterprise instance may run a different version; compare its `/openapi/v2/swagger.json?lang=en|zh` before integrating.
