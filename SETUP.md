SETUP GUIDE: put the masterclass site live for free on GitHub Pages

1. Make a free account at github.com, then create a new repository. Name it masterclass and set it to Public (free Pages needs a public repo).
2. In the repository click Add file, then Upload files. Drag in everything from this folder: index.html, style.css, app.js, config.js, the assets folder and the .nojekyll file. Click Commit changes.
3. Go to Settings, then Pages. Under Build and deployment choose Deploy from a branch, pick main and the root folder, then Save. After a minute your site is live at your username dot github dot io slash masterclass.
4. Your own web address (optional, free): in Settings, Pages, type masterclass.glorianorvor.com in Custom domain. At the place where glorianorvor.com is managed, add a CNAME record named masterclass that points to your GitHub username dot github dot io. Then tick Enforce HTTPS.

CONNECT PAYSTACK
1. In Paystack go to Settings, then API Keys and Webhooks. Copy the PUBLIC key. Never use the secret key on this site.
2. Open config.js and paste it into paystackPublicKey. Test first with your test public key (starts with pk_test), make a test payment, then swap in the live key (starts with pk_live).
3. In Paystack make sure USD is enabled for your account. Without it, dollar payments will fail. Naira charging is off by default.
4. Paste your WhatsApp group invite link into whatsappGroupLink.

EVERY DAY OF THE LAUNCH
1. Prices switch on their own at midnight GMT.
2. As tickets sell, change seatsLeft and diamondLeft in config.js. The page updates for everyone.
3. In Paystack, check each payment shows the amount you expect for that phase before you grant access. Each payment also records the buyer name, ticket, phase and WhatsApp number.
