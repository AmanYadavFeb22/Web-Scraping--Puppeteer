require('dotenv').config();
const puppeteer = require("puppeteer");
const fs = require("fs");
const { extractCaptchaText } = require("./extractText.js");

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 100, 
  });

  const page = await browser.newPage();

  
  await page.goto(process.env.WEBSITE_URL, {
    waitUntil: "networkidle2",
  });

 
  await page.waitForSelector(".loginButton a.login--new", {
    visible: true,
    timeout: 15000,
  });

  
  await Promise.all([
    page.click(".loginButton a.login--new"),
    page.waitForNavigation({ waitUntil: "networkidle2" }),
  ]);

  
  await page.waitForSelector(".continue_btn .login_button", {
    visible: true,
    timeout: 15000,
  });

  
  await page.click(".continue_btn .login_button");


  console.log("Login & Continue to Login flow executed successfully");


    await page.waitForSelector("#username", { visible: true, timeout: 15000 });

  await page.type("#username", process.env.USERNAME, { delay: 100 });
  await page.type("#label2", process.env.PASSWORD, { delay: 100 });



  await page.waitForSelector("#refreshImgCaptcha", {
  visible: true,
  timeout: 15000
});

  const captchaElement = await page.$("#refreshImgCaptcha");


await captchaElement.screenshot({
  path: "captcha_only.png"
});

const captchaText = await extractCaptchaText("./captcha_only.png");
console.log("Captcha:", captchaText);

async function enterCaptchaAndSubmit() {
    const captchaInputSelector = "#loginCaptchaValue";

    while (true) {
      await page.focus(captchaInputSelector);
      await page.click(captchaInputSelector, { clickCount: 3 }); // select all
      await page.keyboard.press("Backspace"); // clear input

      await page.type(captchaInputSelector, captchaText, { delay: 100 });

      // Check the value length
      const valueLength = await page.$eval(captchaInputSelector, (el) => el.value.length);

      if (valueLength === 5) {
        console.log("Captcha typed correctly:", captchaText);

        // Now click login button
        await page.waitForSelector("#Button2", { visible: true });
        await page.click("#Button2");
        console.log("Login button clicked ");
        break;
      } else {
        console.log("Captcha length incorrect, retrying...");
      }
    }
  }

  await enterCaptchaAndSubmit();

  

  console.log("You have clicked login Button");
  
console.log("login process completed completerd");
  // await browser.close()
})();
