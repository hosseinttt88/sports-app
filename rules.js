const rulesButton = document.createElement("button");
rulesButton.textContent = "📜 قوانین";
rulesButton.style.cssText = "width:100%;padding:10px;margin:4px 0;border-radius:8px";

const rulesBox = document.createElement("div");
rulesBox.style.display = "none";
rulesBox.innerHTML = `<ul>
  <li>WinCoin فقط مجازی است. خرید، فروش و تبدیل به پول یا جایزه ندارد.</li>
  <li>ویژه‌ی افراد ۱۸ سال به بالا.</li>
  <li>شروع با ۱۰۰۰ WinCoin. هر شرط از ۱۰ تا ۱۰۰۰۰۰۰۰۰.</li>
  <li>هر شرط با ضریب لحظه‌ی ثبت حساب می‌شود و قابل لغو توسط کاربر نیست.</li>
  <li>شرط‌بندی در ساعت شروع بازی بسته می‌شود و ممکن است زودتر موقتاً بسته شود.</li>
  <li>در هر بازی فقط یک شرط تکی. برگه‌ی ترکیبی ۲ تا ۱۰ بازی دارد و همه باید درست باشند.</li>
  <li>نتیجه بر اساس ۹۰ دقیقه و وقت تلف‌شده است، بدون وقت اضافه و پنالتی.</li>
  <li>اگر بازی لغو شود، مدیر آن را حذف می‌کند: شرط تکی برمی‌گردد و در ترکیبی ضریب آن ۱ می‌شود.</li>
  <li>مدیر می‌تواند خطاهای ثبت را اصلاح کند.</li>
</ul>`;

rulesButton.onclick = () =>
  rulesBox.style.display = rulesBox.style.display === "none" ? "" : "none";
document.getElementById("sponsor").after(rulesButton, rulesBox);