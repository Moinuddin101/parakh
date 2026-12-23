# Parakh – video research desk

`index.html` ko browser me kholo. Bina key ke demo (nakli data) chalta hai.

## 1. Free API key
1. console.cloud.google.com par naya project banao.
2. "YouTube Data API v3" search karke Enable karo.
3. Credentials > Create credentials > API key.
4. Key ko "YouTube Data API v3" tak restrict karo.
5. Parakh > Settings me key dalo. Key kisi ko mat bhejo aur kisi file me mat likho.

## 2. Free hosting aur 24/7 tracker
1. GitHub par `parakh` naam ka public repo banao, branch `main`.
2. Is folder ki saari files upload karo, `.github` folder bhi.
3. Settings > Pages > Source: **GitHub Actions**.
4. Settings > Secrets and variables > Actions > New secret: naam `YT_API_KEY`, value me key.
5. Parakh me competitors aur alerts set karo, Settings se `config.json` download karke repo me badlo.
6. Actions > Parakh tracker > Run workflow. Iske baad har 6 ghante khud chalega.

Website `https://USERNAME.github.io/parakh/` par khulegi. Email ke liye repo me Watch > All Activity rakho.
Website wali key (browser) ko us address tak restrict karo. Tracker ki secret key alag banao, usi project me, kyunki website-restricted key tracker me nahi chalegi.

## Dhyan rakho
- Repo aur website public hain: link wale log tracked channels aur alerts dekh sakte hain. API key nahi dikhti.
- 60 din repo me koi activity na ho to GitHub schedule band kar sakta hai. Actions me jaakar dobara chalu karo.
- Channel stats 30 din baad apne aap delete hote hain (YouTube API policy).
- Quota: roz 100 searches, baaki ke liye 10,000 units. Har keyword alert roz 4 searches leta hai.
- Doosron ke liye tool kholne se pehle YouTube ka compliance audit dekho.
