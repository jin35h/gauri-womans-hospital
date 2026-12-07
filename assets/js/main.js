/**
 * Gauri Women's Hospital — Core Interactions, Navigation, Search, Filtering & Form Handling
 * Uses jQuery + Fetch API + Lucide Icons + Swiper.js
 */
(function ($) {
  'use strict';

  $(function () {
    // 1. Initialize Lucide Icons
    if (typeof window.lucide !== 'undefined') {
      window.lucide.createIcons();
    }

    // 2. Accessible Mobile Drawer Navigation
    const $drawer = $('#mobile-drawer');
    const $openBtn = $('#mobile-menu-open');
    const $closeBtn = $('#mobile-menu-close');

    function openDrawer() {
      $drawer.addClass('is-open').attr('aria-hidden', 'false');
      $openBtn.attr('aria-expanded', 'true');
      $('body').css('overflow', 'hidden');
      $closeBtn.trigger('focus');
    }

    function closeDrawer() {
      $drawer.removeClass('is-open').attr('aria-hidden', 'true');
      $openBtn.attr('aria-expanded', 'false');
      $('body').css('overflow', '');
      $openBtn.trigger('focus');
    }

    $openBtn.on('click', openDrawer);
    $closeBtn.on('click', closeDrawer);

    $drawer.on('click', function (e) {
      if (e.target === this) closeDrawer();
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape' && $drawer.hasClass('is-open')) {
        closeDrawer();
      }
    });

    // 3. Accessible Desktop Dropdown Toggle
    const $dropdownTriggers = $('.js-dropdown-trigger');
    $dropdownTriggers.on('click', function (e) {
      e.preventDefault();
      const $item = $(this).closest('.primary-nav__item');
      const isOpen = $item.hasClass('is-open');
      $('.primary-nav__item').removeClass('is-open').find('.js-dropdown-trigger').attr('aria-expanded', 'false');
      if (!isOpen) {
        $item.addClass('is-open');
        $(this).attr('aria-expanded', 'true');
      }
    });

    $(document).on('click', function (e) {
      if (!$(e.target).closest('.primary-nav__item').length) {
        $('.primary-nav__item').removeClass('is-open').find('.js-dropdown-trigger').attr('aria-expanded', 'false');
      }
    });

    // 4. Initialize Swiper.js if present
    if (typeof window.Swiper === 'function' && $('.js-care-swiper').length) {
      new window.Swiper('.js-care-swiper', {
        slidesPerView: 1,
        spaceBetween: 20,
        grabCursor: true,
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        breakpoints: {
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 }
        }
      });
    }

    // 5. Skiper UI Category Pill Filtering (Blog & FAQ Pages)
    const $filterTabs = $('.js-filter-tab');
    if ($filterTabs.length) {
      $filterTabs.on('click', function () {
        const category = $(this).data('category');
        $filterTabs.removeClass('is-active').attr('aria-pressed', 'false');
        $(this).addClass('is-active').attr('aria-pressed', 'true');

        const $items = $('.js-filter-item');
        $items.each(function () {
          const itemCat = $(this).data('category');
          const matchesCat = category === 'all' || String(itemCat) === String(category);
          $(this).toggleClass('is-hidden', !matchesCat);
        });

        // If FAQ search is also present, re-apply search filter
        if ($('#faq-search-input').length) {
          filterFaqs();
        }
      });
    }

    // 6. FAQ Live Search + Category Filter
    const $faqSearch = $('#faq-search-input');
    function filterFaqs() {
      const query = ($faqSearch.val() || '').trim().toLowerCase();
      const activeCat = $('.js-filter-tab.is-active').data('category') || 'all';
      let visibleCount = 0;

      $('.js-faq-item').each(function () {
        const $item = $(this);
        const itemCat = $item.data('category');
        const text = $item.text().toLowerCase();
        const matchesCat = activeCat === 'all' || String(itemCat) === String(activeCat);
        const matchesQuery = !query || text.includes(query);
        const show = matchesCat && matchesQuery;
        $item.toggleClass('is-hidden', !show);
        if (show) visibleCount++;
      });

      $('#faq-empty-state').toggleClass('is-hidden', visibleCount > 0);
    }

    if ($faqSearch.length) {
      $faqSearch.on('input', filterFaqs);
    }

    // 7. Appointment Enquiry Form Validation & AJAX/Fetch Submission
    const $form = $('#appointment-form');
    if ($form.length) {
      // Set minimum date to today
      const today = new Date().toISOString().split('T')[0];
      $form.find('input[type="date"]').attr('min', today);

      const handleSubmission = async function (formEl) {
        const $status = $('#form-status');
        const $submitBtn = $form.find('button[type="submit"]');

        // Honeypot spam check
        if ($form.find('input[name="website_hp"]').val()) {
          return;
        }

        const payload = {
          patient_name: $form.find('[name="patient_name"]').val().trim(),
          phone: $form.find('[name="phone"]').val().trim(),
          preferred_date: $form.find('[name="preferred_date"]').val(),
          preferred_time: $form.find('[name="preferred_time"]').val(),
          service: $form.find('[name="service"]').val(),
          message: $form.find('[name="message"]').val().trim()
        };

        $submitBtn.prop('disabled', true).text('Submitting Request...');
        $status.removeClass('is-success is-error').hide();

        try {
          const endpoint = $form.attr('data-endpoint');
          if (endpoint && window.location.protocol !== 'file:') {
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (response.ok) {
              const data = await response.json();
              if (data && data.success) {
                $status
                  .addClass('is-success')
                  .html('<strong>Appointment request received.</strong> Our reception desk will call you to confirm your slot. For urgent scheduling, please call <a href="tel:+917859844927">+91 78598 44927</a>.')
                  .show();
                formEl.reset();
                return;
              }
            }
          }
          throw new Error('Static environment fallback');
        } catch (_err) {
          // Graceful static-hosting fallback: prepare pre-filled WhatsApp confirmation without logging PII
          const waText = encodeURIComponent(
            `Hello, I would like to enquire about an appointment at Gauri Women's Hospital.\nName: ${payload.patient_name}\nPhone: ${payload.phone}\nService: ${payload.service}\nPreferred Date: ${payload.preferred_date || 'Flexible'}\nPreferred Time: ${payload.preferred_time || 'Flexible'}`
          );
          const waUrl = `https://wa.me/917859844927?text=${waText}`;
          $status
            .addClass('is-success')
            .html(
              `<strong>Your appointment details are ready to send.</strong> Please tap below to confirm directly via WhatsApp or call <a href="tel:+917859844927">+91 78598 44927</a>.<br><br><a class="btn btn--whatsapp btn--sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">Send Appointment Request on WhatsApp</a>`
            )
            .show();
        } finally {
          $submitBtn.prop('disabled', false).text('Request Appointment');
        }
      };

      if ($.fn.validate) {
        $.validator.addMethod('indianPhone', function (value, element) {
          const cleaned = value.replace(/[\s\-()]/g, '');
          return this.optional(element) || /^(\+91)?[6-9]\d{9}$/.test(cleaned);
        }, 'Please enter a valid 10-digit Indian mobile number.');

        $form.validate({
          rules: {
            patient_name: { required: true, minlength: 2 },
            phone: { required: true, indianPhone: true },
            preferred_date: { required: true },
            service: { required: true },
            consent: { required: true }
          },
          messages: {
            patient_name: 'Please enter the patient’s full name.',
            phone: 'Please enter a valid mobile number so our desk can confirm your slot.',
            preferred_date: 'Please select a preferred date.',
            service: 'Please select a consultation category.',
            consent: 'Please confirm your consent for appointment scheduling.'
          },
          errorPlacement: function (error, element) {
            if (element.attr('type') === 'checkbox') {
              error.insertAfter(element.closest('.form-consent'));
            } else {
              error.insertAfter(element);
            }
          },
          submitHandler: function (formEl) {
            handleSubmission(formEl);
          }
        });
      } else {
        $form.on('submit', function (e) {
          e.preventDefault();
          if (this.checkValidity()) {
            handleSubmission(this);
          } else {
            this.reportValidity();
          }
        });
      }
    }
  });
})(window.jQuery);
