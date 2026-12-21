// Constante del número de WhatsApp oficial y precio unitario
const PHONE_NUMBER = "51972252412";
const PAPA_UNIT_PRICE = 5; // S/. 5.00 por papa rellena en el cálculo de la web

document.addEventListener("DOMContentLoaded", () => {
  // Elementos de Cantidad de Papas
  const qtyInput = document.getElementById("qty-potato");
  const btnMinus = document.getElementById("btn-minus");
  const btnPlus = document.getElementById("btn-plus");
  const potatoSubtotalText = document.getElementById("potato-subtotal-text");

  // Elementos de Refresco de Cebada
  const radioCards = document.querySelectorAll(".radio-card");

  // Elementos de Programación de Entrega (Hoy vs Otro Día)
  const deliveryTypeCards = document.querySelectorAll(".delivery-type-card");
  const scheduledFields = document.getElementById("scheduled-fields");
  const scheduledDateInput = document.getElementById("scheduled-date");
  const scheduledTimeSelect = document.getElementById("scheduled-time");

  // Complementos y Datos de Contacto
  const checkPills = document.querySelectorAll(".check-pill");
  const checkSalsa = document.getElementById("check-salsa");
  const checkAji = document.getElementById("check-aji");
  const clientName = document.getElementById("client-name");
  const clientAddress = document.getElementById("client-address");

  // Elementos del Desglose de Precios (Resumen en Vivo)
  const breakdownPotatoesLabel = document.getElementById("breakdown-potatoes-label");
  const breakdownPotatoesPrice = document.getElementById("breakdown-potatoes-price");
  const breakdownDrinkLabel = document.getElementById("breakdown-drink-label");
  const breakdownDrinkPrice = document.getElementById("breakdown-drink-price");
  const breakdownCremasText = document.getElementById("breakdown-cremas-text");
  const breakdownDeliveryTiming = document.getElementById("breakdown-delivery-timing");
  const totalPriceDisplay = document.getElementById("total-price-display");
  const btnSendWhatsApp = document.getElementById("btn-send-whatsapp");

  // Elementos de navegación móvil
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // ==========================================
  // Configuración inicial de fechas mínimas
  // ==========================================
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  
  if (scheduledDateInput) {
    scheduledDateInput.min = todayStr;

    // Sugerir fecha de mañana por defecto
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tY = tomorrow.getFullYear();
    const tM = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const tD = String(tomorrow.getDate()).padStart(2, '0');
    scheduledDateInput.value = `${tY}-${tM}-${tD}`;

    scheduledDateInput.addEventListener("change", updateCalculation);
  }

  if (scheduledTimeSelect) {
    scheduledTimeSelect.addEventListener("change", updateCalculation);
  }

  // ==========================================
  // 1. Selector de Cantidad de Papas (+ / -)
  // ==========================================
  btnMinus.addEventListener("click", () => {
    let currentVal = parseInt(qtyInput.value) || 1;
    if (currentVal > 1) {
      qtyInput.value = currentVal - 1;
      updateCalculation();
    }
  });

  btnPlus.addEventListener("click", () => {
    let currentVal = parseInt(qtyInput.value) || 1;
    if (currentVal < 50) {
      qtyInput.value = currentVal + 1;
      updateCalculation();
    }
  });

  // ==========================================
  // 2. Selección de Refresco de Cebada (Mediano S/ 4, Pequeño S/ 2, Sin Refresco S/ 0)
  // ==========================================
  radioCards.forEach((card) => {
    card.addEventListener("click", () => {
      radioCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      const radioInput = card.querySelector("input[type='radio']");
      if (radioInput) radioInput.checked = true;
      updateCalculation();
    });
  });

  // ==========================================
  // 3. Programación de Entrega (Hoy vs Otro Día)
  // ==========================================
  deliveryTypeCards.forEach((card) => {
    card.addEventListener("click", () => {
      deliveryTypeCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      const radio = card.querySelector("input[type='radio']");
      if (radio) {
        radio.checked = true;
        if (radio.value === "programado") {
          scheduledFields.style.display = "block";
        } else {
          scheduledFields.style.display = "none";
        }
      }
      updateCalculation();
    });
  });

  // ==========================================
  // 4. Complementos (Mayonesa y Ají - Opcionales: ambos, uno o ninguno)
  // ==========================================
  checkPills.forEach((pill) => {
    const checkbox = pill.querySelector("input[type='checkbox']");
    if (!checkbox) return;

    // Sincronizar estado inicial
    pill.classList.toggle("checked", checkbox.checked);

    // Escuchar el cambio nativo al hacer clic
    checkbox.addEventListener("change", () => {
      pill.classList.toggle("checked", checkbox.checked);
      updateCalculation();
    });
  });

  // Función auxiliar para formatear la fecha con día de la semana
  function formatHumanDate(dateStr) {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    const day = parseInt(parts[2]);
    const dateObj = new Date(year, month, day);

    const daysWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];

    const dayName = daysWeek[dateObj.getDay()];
    const monthName = months[dateObj.getMonth()];

    return `${dayName} ${day} de ${monthName}`;
  }

  // ==========================================
  // 5. Cálculo Dinámico de Precios en Pantalla y Resumen
  // ==========================================
  function updateCalculation() {
    const qty = parseInt(qtyInput.value) || 1;
    const potatoSubtotal = qty * PAPA_UNIT_PRICE;

    // Actualizar indicador al lado del stepper
    if (potatoSubtotalText) {
      potatoSubtotalText.innerHTML = `Subtotal: <strong>S/. ${potatoSubtotal.toFixed(2)}</strong>`;
    }

    // Refresco seleccionado
    const selectedDrink = document.querySelector("input[name='cebada_option']:checked");
    let drinkPrice = 0;
    let drinkName = "No";

    if (selectedDrink) {
      drinkPrice = parseFloat(selectedDrink.getAttribute("data-price")) || 0;
      if (selectedDrink.value.includes("Mediano")) {
        drinkName = "Mediano";
      } else if (selectedDrink.value.includes("Pequeño")) {
        drinkName = "Pequeño";
      } else {
        drinkName = "No";
      }
    }

    // Timing de Entrega
    const selectedTiming = document.querySelector("input[name='order_timing']:checked");
    const isProgrammed = selectedTiming && selectedTiming.value === "programado";
    let timingText = "Para Hoy Mismo (Lo antes posible)";

    if (isProgrammed && scheduledDateInput) {
      const formattedDate = formatHumanDate(scheduledDateInput.value);
      const chosenTime = scheduledTimeSelect ? scheduledTimeSelect.value : "1:00 PM";
      timingText = `Programado para ${formattedDate} a las ${chosenTime}`;
    }

    // Cremas / Acompañamiento
    let compText = "";
    const hasMayonesa = checkSalsa && checkSalsa.checked;
    const hasAji = checkAji && checkAji.checked;

    if (hasMayonesa && hasAji) {
      compText = "Mayonesa y Ají de la Casa";
    } else if (hasMayonesa && !hasAji) {
      compText = "Solo Mayonesa";
    } else if (!hasMayonesa && hasAji) {
      compText = "Solo Ají de la Casa";
    } else {
      compText = "Sin cremas (Ninguno)";
    }

    // Total general en pantalla
    const total = potatoSubtotal + drinkPrice;

    // Actualizar Desglose en UI
    if (breakdownPotatoesLabel) {
      breakdownPotatoesLabel.textContent = `${qty} ${qty === 1 ? 'Papa Rellena' : 'Papas Rellenas'}:`;
    }
    if (breakdownPotatoesPrice) {
      breakdownPotatoesPrice.textContent = `S/. ${potatoSubtotal.toFixed(2)}`;
    }

    if (breakdownDrinkLabel) {
      breakdownDrinkLabel.textContent = `Refresco de Cebada:`;
    }
    if (breakdownDrinkPrice) {
      breakdownDrinkPrice.textContent = drinkPrice > 0 ? `${drinkName} (+ S/. ${drinkPrice.toFixed(2)})` : "No";
    }

    if (breakdownCremasText) {
      breakdownCremasText.textContent = compText;
    }

    if (breakdownDeliveryTiming) {
      breakdownDeliveryTiming.textContent = timingText;
    }

    if (totalPriceDisplay) {
      totalPriceDisplay.textContent = `S/. ${total.toFixed(2)}`;
    }
  }

  // ==========================================
  // 6. Construcción y Envío del Pedido a WhatsApp (¡SIN PRECIOS!)
  // ==========================================
  btnSendWhatsApp.addEventListener("click", () => {
    const qty = parseInt(qtyInput.value) || 1;

    // Refresco: "No", "Sí, Tamaño Mediano", o "Sí, Tamaño Pequeño"
    const selectedDrink = document.querySelector("input[name='cebada_option']:checked");
    let drinkText = "No";
    if (selectedDrink) {
      if (selectedDrink.value.includes("Mediano")) {
        drinkText = "Sí, Tamaño Mediano";
      } else if (selectedDrink.value.includes("Pequeño")) {
        drinkText = "Sí, Tamaño Pequeño";
      } else {
        drinkText = "No";
      }
    }

    // Timing de Entrega
    const selectedTiming = document.querySelector("input[name='order_timing']:checked");
    const isProgrammed = selectedTiming && selectedTiming.value === "programado";
    let timingMsg = "⚡ *Para Hoy Mismo* (lo antes posible dentro del horario de atención)";

    if (isProgrammed && scheduledDateInput) {
      const formattedDate = formatHumanDate(scheduledDateInput.value);
      const chosenTime = scheduledTimeSelect ? scheduledTimeSelect.value : "1:00 PM";
      timingMsg = `📅 *Programado para:* ${formattedDate} - ${chosenTime}`;
    }

    // Complementos opcionales (ambos, uno, o ninguno)
    let compText = "";
    const hasMayonesa = checkSalsa && checkSalsa.checked;
    const hasAji = checkAji && checkAji.checked;

    if (hasMayonesa && hasAji) {
      compText = "Mayonesa y Ají de la Casa";
    } else if (hasMayonesa && !hasAji) {
      compText = "Solo Mayonesa";
    } else if (!hasMayonesa && hasAji) {
      compText = "Solo Ají de la Casa";
    } else {
      compText = "Sin cremas (Ninguno)";
    }

    // Datos del cliente (opcionales)
    const name = clientName ? clientName.value.trim() : "";
    const address = clientAddress ? clientAddress.value.trim() : "";

    // Redacción estructurada del mensaje de WhatsApp (¡SIN PRECIOS!)
    let message = `¡Hola! 👋 Deseo realizar un pedido de *Papa Rellena Criolla*:\n\n`;
    message += `🥔 *Papas Rellenas:* ${qty} ${qty === 1 ? 'unidad' : 'unidades'}\n`;
    message += `🌾 *Refresco de Cebada:* ${drinkText}\n`;
    message += `🛵 *Entrega:* ${timingMsg}\n`;
    message += `🥗 *Cremas/Acompañamiento:* ${compText}\n`;

    if (name) {
      message += `\n👤 *Nombre:* ${name}`;
    }
    if (address) {
      message += `\n📍 *Dirección / Delivery:* ${address}`;
    }

    message += `\n\n¿Me confirma la disponibilidad y recepción del pedido, por favor? ¡Muchas gracias!`;

    // Codificar URL para WhatsApp
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${PHONE_NUMBER}?text=${encodedMessage}`;

    // Abrir WhatsApp en pestaña nueva
    window.open(whatsappUrl, "_blank");
  });

  // ==========================================
  // 7. Menú Hamburguesa en Móviles
  // ==========================================
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");
      const icon = menuToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars");
        icon.classList.toggle("fa-xmark");
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        const icon = menuToggle.querySelector("i");
        if (icon) {
          icon.classList.add("fa-bars");
          icon.classList.remove("fa-xmark");
        }
      });
    });
  }

  // ==========================================
  // 8. Enlace Activo en el Menú según el Scroll
  // ==========================================
  const sections = document.querySelectorAll("section[id]");

  function scrollActive() {
    const scrollY = window.pageYOffset;

    sections.forEach((current) => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute("id");
      const link = document.querySelector(`.nav-menu a[href*='${sectionId}']`);

      if (link) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      }
    });
  }

  window.addEventListener("scroll", scrollActive);

  // Inicializar cálculo en pantalla
  updateCalculation();
});
