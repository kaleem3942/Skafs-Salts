var PAGES = ['home','easy-spices','classic-salts','pasta-salt','crystal-salt','masalas','checkout'];
  var nav = document.getElementById('mainNav');
  var menuBtn = document.getElementById('menuBtn');

  function currentPage(){
    var h = (location.hash || '#home').replace('#','');
    return PAGES.indexOf(h) >= 0 ? h : 'home';
  }
  function showPage(pageName){
    var p = PAGES.indexOf(pageName) >= 0 ? pageName : currentPage();
    document.querySelectorAll('.page').forEach(function(el){
      el.classList.toggle('active', el.getAttribute('data-page') === p);
    });
    document.querySelectorAll('.main-nav a[data-nav]').forEach(function(a){
      a.classList.toggle('active', a.getAttribute('data-nav') === p);
    });
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded','false');
    if (p === 'checkout' && typeof updateCheckout === 'function') updateCheckout();
    /* Jump straight to the top: the page's smooth scrolling would
       otherwise glide up from deep on the previous page and leave
       the new page's heading hidden under the sticky header. */
    try { window.scrollTo({top: 0, left: 0, behavior: 'instant'}); }
    catch (e) { window.scrollTo(0,0); }
  }
  /* Open the page directly on tap instead of waiting for a hash change:
     if the address already ends in that page's hash (for example
     #easy-spices), tapping its link again fires no hashchange event,
     so hash-only navigation left the front page showing. */
  function goToPage(pageName){
    if (PAGES.indexOf(pageName) < 0) return;
    showPage(pageName);
    if (location.hash !== '#' + pageName) location.hash = pageName;
  }
  document.addEventListener('click', function(e){
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest ? e.target.closest('a[data-nav]') : null;
    if (!link) return;
    e.preventDefault();
    goToPage(link.getAttribute('data-nav'));
  });
  window.addEventListener('hashchange', function(){ showPage(); });
  showPage();

  function closeMenu(){
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded','false');
  }
  menuBtn.addEventListener('click', function(){
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function(e){
    if (nav.classList.contains('open') && !e.target.closest('.site-head')) closeMenu();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && nav.classList.contains('open')){ closeMenu(); menuBtn.focus(); }
  });
  window.addEventListener('resize', function(){
    if (window.innerWidth > 1024) closeMenu();
  });

  /* ---------- Cart (this visit only) ---------- */
  var cart = {};
  var cartBtn = document.getElementById('cartBtn');
  var cartCount = document.getElementById('cartCount');
  var cartDrawer = document.getElementById('cartDrawer');
  var cartOverlay = document.getElementById('cartOverlay');
  var cartItems = document.getElementById('cartItems');
  var cartSubtotal = document.getElementById('cartSubtotal');
  var cartMsg = document.getElementById('cartMsg');
  var cartToast = document.getElementById('cartToast');
  var cartToastText = document.getElementById('cartToastText');
  var toastTimer = null;

  function money(n, currency){
    if (currency === 'PKR') return 'Rs.' + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    return '€' + n.toFixed(2);
  }
  function cartTotals(){
    var count = 0, eur = 0, pkr = 0;
    Object.keys(cart).forEach(function(id){
      count += cart[id].qty;
      if (cart[id].currency === 'PKR') pkr += cart[id].qty * cart[id].price;
      else eur += cart[id].qty * cart[id].price;
    });
    return {count: count, total: eur, eur: eur, pkr: pkr};
  }
  function totalText(t){
    var parts = [];
    if (t.eur > 0 || !t.pkr) parts.push(money(t.eur));
    if (t.pkr > 0) parts.push(money(t.pkr, 'PKR'));
    return parts.join(' + ');
  }
  function renderCart(){
    var ids = Object.keys(cart);
    var t = cartTotals();
    cartCount.textContent = t.count;
    cartSubtotal.textContent = totalText(t);
    var coBtn = document.getElementById('checkoutBtn');
    if (coBtn) coBtn.disabled = !ids.length;
    if (!ids.length){
      cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.<br>Add a salt or spice blend to get started.</p>';
      if (typeof updateCheckout === 'function') updateCheckout();
      return;
    }
    cartItems.innerHTML = ids.map(function(id){
      var item = cart[id];
      return '<div class="cart-item">' +
        '<div><div class="cart-item-name">' + item.name + '</div>' +
        '<div class="cart-item-unit">' + money(item.price, item.currency) + ' each</div>' +
        '<div class="qty-row">' +
          '<button type="button" class="qty-btn" data-cart-action="dec" data-id="' + id + '" aria-label="Remove one ' + item.name + '">−</button>' +
          '<span class="qty-num" aria-label="Quantity">' + item.qty + '</span>' +
          '<button type="button" class="qty-btn" data-cart-action="inc" data-id="' + id + '" aria-label="Add one more ' + item.name + '">+</button>' +
          '<button type="button" class="remove-btn" data-cart-action="remove" data-id="' + id + '">Remove</button>' +
        '</div></div>' +
        '<div class="cart-item-total">' + money(item.price * item.qty, item.currency) + '</div>' +
      '</div>';
    }).join('');
    if (typeof updateCheckout === 'function') updateCheckout();
  }
  function openCart(){
    renderCart();
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    cartDrawer.setAttribute('aria-hidden','false');
    document.getElementById('cartClose').focus();
  }
  function closeCart(){
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden','true');
  }
  cartBtn.addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', function(){ closeCart(); cartBtn.focus(); });
  cartOverlay.addEventListener('click', closeCart);
  document.getElementById('cartToastBtn').addEventListener('click', function(){
    cartToast.classList.remove('show');
    openCart();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && cartDrawer.classList.contains('open')){ closeCart(); cartBtn.focus(); }
  });

  document.querySelectorAll('[data-add]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-id');
      var name = btn.getAttribute('data-name');
      var price = parseFloat(btn.getAttribute('data-price'));
      var currency = btn.getAttribute('data-currency') || 'EUR';
      if (cart[id]) cart[id].qty += 1;
      else cart[id] = {name: name, price: price, qty: 1, currency: currency};
      renderCart();
      var original = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.classList.add('added');
      setTimeout(function(){ btn.textContent = original; btn.classList.remove('added'); }, 1300);
      cartToastText.textContent = 'Added to cart: ' + name;
      cartToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function(){ cartToast.classList.remove('show'); }, 3500);
    });
  });

  cartItems.addEventListener('click', function(e){
    var btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    var action = btn.getAttribute('data-cart-action');
    if (!cart[id]) return;
    if (action === 'inc') cart[id].qty += 1;
    if (action === 'dec'){ cart[id].qty -= 1; if (cart[id].qty <= 0) delete cart[id]; }
    if (action === 'remove') delete cart[id];
    cartMsg.textContent = '';
    renderCart();
  });

  document.getElementById('clearCartBtn').addEventListener('click', function(){
    cart = {};
    cartMsg.textContent = 'Cart cleared.';
    renderCart();
  });

  /* ---------- Professional checkout: Bank / Easypaisa / JazzCash ---------- */
  var PAY_METHODS = {
    bank:      {label: 'Bank Account Transfer', senderLabel: 'Sender account title', account: 'Bank account (IBAN shown at checkout)'},
    easypaisa: {label: 'Easypaisa',             senderLabel: 'Your Easypaisa number', account: 'Easypaisa number shown at checkout'},
    jazzcash:  {label: 'JazzCash',              senderLabel: 'Your JazzCash number',  account: 'JazzCash number shown at checkout'}
  };
  var checkoutForm = document.getElementById('checkoutForm');
  var checkoutLayout = document.getElementById('checkoutLayout');
  var checkoutEmpty = document.getElementById('checkoutEmpty');
  var checkoutItems = document.getElementById('checkoutItems');
  var orderConfirmation = document.getElementById('orderConfirmation');
  var lastOrder = null;
  var showingConfirmation = false;

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function selectedPayMethod(){
    var r = document.querySelector('input[name="payMethod"]:checked');
    return r ? r.value : 'easypaisa';
  }
  function syncPayMethod(){
    var method = selectedPayMethod();
    document.querySelectorAll('[data-pay-option]').forEach(function(el){
      el.classList.toggle('selected', el.getAttribute('data-pay-option') === method);
    });
    document.getElementById('coPayMethod').textContent = PAY_METHODS[method].label;
    document.getElementById('paySenderLabel').innerHTML =
      PAY_METHODS[method].senderLabel + ' <span class="opt">(optional)</span>';
    var sender = document.getElementById('paySender');
    sender.placeholder = method === 'bank' ? 'Name on your bank account' : 'e.g. 0300 1234567';
    sender.type = method === 'bank' ? 'text' : 'tel';
  }
  function updateCheckout(){
    if (!checkoutLayout || typeof cart === 'undefined') return;
    if (showingConfirmation) return;
    var ids = Object.keys(cart);
    var t = cartTotals();
    checkoutEmpty.hidden = ids.length > 0;
    checkoutForm.hidden = !ids.length;
    orderConfirmation.hidden = true;
    var stepCur = document.getElementById('coStepCurrent');
    var stepDone = document.getElementById('coStepDone');
    stepCur.className = 'current'; stepCur.querySelector('.step-num').textContent = '2';
    stepDone.className = ''; stepDone.querySelector('.step-num').textContent = '3';
    checkoutItems.innerHTML = ids.map(function(id){
      var item = cart[id];
      return '<div class="summary-item">' +
        '<div><div class="nm">' + esc(item.name) + '</div>' +
        '<div class="un">' + money(item.price, item.currency) + ' each</div>' +
        '<div class="qty-row">' +
          '<button type="button" class="qty-btn" data-co-action="dec" data-id="' + id + '" aria-label="Remove one ' + esc(item.name) + '">−</button>' +
          '<span class="qty-num" aria-label="Quantity">' + item.qty + '</span>' +
          '<button type="button" class="qty-btn" data-co-action="inc" data-id="' + id + '" aria-label="Add one more ' + esc(item.name) + '">+</button>' +
          '<button type="button" class="remove-btn" data-co-action="remove" data-id="' + id + '">Remove</button>' +
        '</div></div>' +
        '<div class="tt">' + money(item.price * item.qty, item.currency) + '</div>' +
      '</div>';
    }).join('');
    document.getElementById('coSubtotal').textContent = totalText(t);
    document.getElementById('coTotal').textContent = totalText(t);
    document.getElementById('placeOrderBtn').textContent =
      'Place Order · ' + totalText(t) + ' via ' + PAY_METHODS[selectedPayMethod()].label;
    syncPayMethod();
  }

  document.querySelectorAll('input[name="payMethod"]').forEach(function(radio){
    radio.addEventListener('change', updateCheckout);
  });
  checkoutItems.addEventListener('click', function(e){
    var btn = e.target.closest('[data-co-action]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    var action = btn.getAttribute('data-co-action');
    if (!cart[id]) return;
    if (action === 'inc') cart[id].qty += 1;
    if (action === 'dec'){ cart[id].qty -= 1; if (cart[id].qty <= 0) delete cart[id]; }
    if (action === 'remove') delete cart[id];
    renderCart();
  });
  document.getElementById('checkoutBtn').addEventListener('click', function(){
    if (!Object.keys(cart).length) return;
    closeCart();
    goToPage('checkout');
  });
  document.getElementById('continueBtn').addEventListener('click', function(){
    closeCart(); cartBtn.focus();
  });

  function fieldValue(id){ return document.getElementById(id).value.trim(); }
  function setInvalid(id, invalid){
    document.getElementById(id).closest('.field').classList.toggle('invalid', invalid);
    return !invalid;
  }
  ['coName','coPhone','coEmail','coCity','coAddress'].forEach(function(id){
    document.getElementById(id).addEventListener('input', function(){ setInvalid(id, false); });
  });

  checkoutForm.addEventListener('submit', function(e){
    e.preventDefault();
    var ids = Object.keys(cart);
    if (!ids.length){ updateCheckout(); return; }
    var name = fieldValue('coName');
    var phone = fieldValue('coPhone');
    var email = fieldValue('coEmail');
    var city = fieldValue('coCity');
    var address = fieldValue('coAddress');
    var checks = [
      ['coName', name.length < 3],
      ['coPhone', phone.replace(/\D/g, '').length < 10],
      ['coEmail', email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)],
      ['coCity', city.length < 2],
      ['coAddress', address.length < 10]
    ];
    var firstBad = null;
    checks.forEach(function(c){
      setInvalid(c[0], c[1]);
      if (c[1] && !firstBad) firstBad = c[0];
    });
    var errorBox = document.getElementById('coErrorBox');
    if (firstBad){
      errorBox.textContent = 'Please complete the highlighted fields so we can deliver your order.';
      errorBox.classList.add('show');
      document.getElementById(firstBad).focus();
      document.getElementById(firstBad).scrollIntoView({block: 'center'});
      return;
    }
    errorBox.classList.remove('show');
    var method = selectedPayMethod();
    var now = new Date();
    var ref = 'SKAFS-' + now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') +
      '-' + Math.floor(1000 + Math.random() * 9000);
    lastOrder = {
      ref: ref, name: name, phone: phone, email: email, city: city,
      postal: fieldValue('coPostal'), address: address, notes: fieldValue('coNotes'),
      method: method, methodLabel: PAY_METHODS[method].label,
      sender: fieldValue('paySender'), tid: fieldValue('payTid'),
      total: cartTotals().total, totalText: totalText(cartTotals()),
      items: ids.map(function(id){
        return {name: cart[id].name, price: cart[id].price, qty: cart[id].qty, currency: cart[id].currency};
      })
    };
    showingConfirmation = true;
    checkoutForm.hidden = true;
    checkoutEmpty.hidden = true;
    orderConfirmation.hidden = false;
    var stepCur = document.getElementById('coStepCurrent');
    var stepDone = document.getElementById('coStepDone');
    stepCur.className = 'done'; stepCur.querySelector('.step-num').textContent = '✓';
    stepDone.className = 'current';
    document.getElementById('confirmRef').textContent = 'Order reference: ' + ref;
    var facts = [
      ['Name', name], ['Mobile / WhatsApp', phone],
      ['Delivery to', address + ', ' + city + (lastOrder.postal ? ' ' + lastOrder.postal : '')],
      ['Payment method', lastOrder.methodLabel],
      ['Total to pay', lastOrder.totalText]
    ];
    if (email) facts.splice(2, 0, ['Email', email]);
    if (lastOrder.sender) facts.push([PAY_METHODS[method].senderLabel, lastOrder.sender]);
    if (lastOrder.tid) facts.push(['Transaction ID / Reference', lastOrder.tid]);
    document.getElementById('confirmGrid').innerHTML = facts.map(function(f){
      return '<div class="fact"><b>' + esc(f[1]) + '</b><span>' + esc(f[0]) + '</span></div>';
    }).join('');
    document.getElementById('confirmItems').innerHTML = lastOrder.items.map(function(item){
      return '<div class="summary-item"><div><div class="nm">' + esc(item.name) + '</div>' +
        '<div class="un">' + item.qty + ' × ' + money(item.price, item.currency) + '</div></div>' +
        '<div class="tt">' + money(item.price * item.qty, item.currency) + '</div></div>';
    }).join('');
    document.getElementById('confirmSteps').innerHTML =
      '<li>Pay <b>' + lastOrder.totalText + '</b> via <b>' + esc(lastOrder.methodLabel) +
        '</b> to the ' + esc(PAY_METHODS[method].account) + '.</li>' +
      '<li>Use order reference <b>' + esc(ref) + '</b> as your payment reference where possible.</li>' +
      '<li>Send us this order summary (Copy Order Details below) with your payment screenshot / transaction ID to confirm dispatch.</li>';
    document.getElementById('confirmMsg').textContent = '';
    cart = {};
    renderCart();
    window.scrollTo(0, 0);
  });

  function orderText(){
    if (!lastOrder) return '';
    var lines = [
      'Skafs Salts — Order ' + lastOrder.ref,
      '------------------------------'
    ];
    lastOrder.items.forEach(function(item){
      lines.push(item.qty + ' × ' + item.name + ' — ' + money(item.price * item.qty, item.currency));
    });
    lines.push('Total to pay: ' + lastOrder.totalText);
    lines.push('Payment method: ' + lastOrder.methodLabel);
    if (lastOrder.sender) lines.push(PAY_METHODS[lastOrder.method].senderLabel + ': ' + lastOrder.sender);
    if (lastOrder.tid) lines.push('Transaction ID / Reference: ' + lastOrder.tid);
    lines.push('------------------------------');
    lines.push('Name: ' + lastOrder.name);
    lines.push('Mobile / WhatsApp: ' + lastOrder.phone);
    if (lastOrder.email) lines.push('Email: ' + lastOrder.email);
    lines.push('Address: ' + lastOrder.address + ', ' + lastOrder.city +
      (lastOrder.postal ? ' ' + lastOrder.postal : ''));
    if (lastOrder.notes) lines.push('Notes: ' + lastOrder.notes);
    return lines.join('\n');
  }
  document.getElementById('copyOrderBtn').addEventListener('click', function(){
    var text = orderText();
    if (!text) return;
    var msg = document.getElementById('confirmMsg');
    function done(){ msg.textContent = 'Order details copied — paste them anywhere to send your order.'; }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  });
  document.getElementById('downloadOrderBtn').addEventListener('click', function(){
    var text = orderText();
    if (!text) return;
    var blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'skafs-salts-order-' + lastOrder.ref + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    document.getElementById('confirmMsg').textContent = 'Order downloaded as a text file.';
  });
  document.getElementById('continueShoppingBtn').addEventListener('click', function(){
    showingConfirmation = false;
    lastOrder = null;
    checkoutForm.reset();
    document.querySelector('input[name="payMethod"][value="easypaisa"]').checked = true;
    location.hash = 'classic-salts';
  });
  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  renderCart();
