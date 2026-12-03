window.XMAS_PROMO = {
  start: '2026-12-05T00:00:00+08:00',
  end:   '2026-12-25T23:59:59.999+08:00',
  threshold: 3000,
  off: 500
};

class ShoppingCart {
  constructor() {
    this.items = [];
    this.lineUrl = 'https://lin.ee/9zUQhq9';
    this.loadCart();
  }

  addToCart(product) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += (product.quantity || 1);
    } else {
      this.items.push({...product, quantity: product.quantity || 1});
    }
    this.saveCart();
    this.updateCartBadge();
    this.showToast('✓ ' + product.name + ' 已加入購物車');
  }

  removeItem(index) {
    this.items.splice(index, 1);
    this.saveCart();
    this.updateCartBadge();
  }

  updateQuantity(index, qty) {
    const q = parseInt(qty);
    if (q > 0) {
      this.items[index].quantity = q;
    } else {
      this.items.splice(index, 1);
    }
    this.saveCart();
    this.updateCartBadge();
  }

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  // 聖誕活動：12/5 00:00 ～ 12/25 23:59（台灣時間）單筆滿 $3,000 現折 $500
  promoState() {
    const p = window.XMAS_PROMO;
    const now = Date.now();
    if (now < new Date(p.start).getTime()) return 'before';
    if (now > new Date(p.end).getTime()) return 'ended';
    return 'active';
  }

  getDiscount() {
    const p = window.XMAS_PROMO;
    if (this.promoState() !== 'active') return 0;
    return this.getTotal() >= p.threshold ? p.off : 0;
  }

  getPayable() {
    return this.getTotal() - this.getDiscount();
  }

  // 更新側欄「總計」與折扣提示（各頁共用）
  renderTotals() {
    const totalEl = document.getElementById('total-price');
    if (!totalEl) return;
    const box = totalEl.closest('p');
    let line = document.getElementById('cart-discount-line');
    if (!line && box) {
      line = document.createElement('p');
      line.id = 'cart-discount-line';
      line.style.cssText = 'font-size:.85rem;text-align:right;margin:0 0 6px;color:#B97A5A;';
      box.parentNode.insertBefore(line, box);
    }
    const p = window.XMAS_PROMO;
    const gross = this.getTotal();
    const disc = this.getDiscount();
    totalEl.textContent = (gross - disc).toLocaleString();
    if (!line) return;
    if (gross === 0) { line.style.display = 'none'; return; }
    line.style.display = 'block';
    if (disc > 0) {
      line.innerHTML = '🎄 聖誕滿額現折：原價 NT$' + gross.toLocaleString() + '，現折 −NT$' + disc;
    } else if (this.promoState() === 'active') {
      line.innerHTML = '🎄 聖誕優惠：再選 NT$' + (p.threshold - gross).toLocaleString() + ' 即可現折 $' + p.off;
    } else {
      line.style.display = 'none';
    }
  }

  saveCart() {
    try { localStorage.setItem('senlacer_cart', JSON.stringify(this.items)); } catch(e){}
  }

  loadCart() {
    try {
      const saved = localStorage.getItem('senlacer_cart');
      if (saved) this.items = JSON.parse(saved);
    } catch(e){ this.items = []; }
  }

  updateCartBadge() {
    const count = this.items.length;
    // 更新側欄內 badge
    document.querySelectorAll('#cart-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
    // 更新導覽列 badge
    document.querySelectorAll('.cart-nav-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  showToast(msg) {
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#4A3B2F;color:#F3ECE0;padding:14px 28px;border-radius:30px;z-index:10000;font-size:.92rem;box-shadow:0 4px 16px rgba(0,0,0,.2);white-space:nowrap;';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  checkout() {
    if (this.items.length === 0) {
      this.showToast('⚠️ 購物車為空');
      return;
    }
    // 關閉側欄
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
    // 跳轉至訂單表單
    window.location.href = 'order-form.html';
  }
}

window.cart = new ShoppingCart();
window.addEventListener('DOMContentLoaded', function() {
  window.cart.updateCartBadge();
});

// 手機版導覽選單開關（漢堡選單）
function toggleMobileNav() {
  var links = document.querySelector('.navlinks, .nav-drop');
  var btn = document.querySelector('.nav-toggle');
  if (!links || !btn) return;
  var isOpen = links.classList.toggle('mobile-open');
  btn.classList.toggle('active', isOpen);
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}
// 點擊選單連結後自動收合（避免切頁後選單仍展開）
window.addEventListener('DOMContentLoaded', function() {
  var links = document.querySelector('.navlinks, .nav-drop');
  if (!links) return;
  links.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      links.classList.remove('mobile-open');
      var btn = document.querySelector('.nav-toggle');
      if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-expanded','false'); }
    });
  });
});
