/* Preview copy: the form is not connected, so nothing reaches the live enquiries list.
   Copy js/enquiry.js and js/supabase-config.js from the live site when this version goes live. */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('enquiryForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = document.getElementById('enquiryStatus');
    s.textContent = 'This is a preview, so the form is not connected yet. Please email steve@justbuild.com.sg or WhatsApp +65 9695 0765.';
    s.hidden = false;
  });
});
