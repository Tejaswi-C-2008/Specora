// Sample client requests drawn directly from the Round 1 proposal scenarios
export const SAMPLE_REQUESTS = [
  {
    id: 'ecommerce',
    label: 'Online Shopping Site',
    projectType: 'E-commerce Store',
    message:
      'I need an online shopping website where customers can browse products, add them to a cart, and track orders. Make it look modern and launch it quickly.',
    sampleReply:
      'Customers should pay using UPI and cards (Razorpay), and we also want Cash on Delivery. For order tracking, just showing Placed, Packed, and Delivered status is fine. I will send product photos and prices by Friday. Also we need an admin panel to add products. We do not need a mobile app yet.'
  },
  {
    id: 'canvas',
    label: 'Canvas Drawing App',
    projectType: 'Canvas / Drawing App',
    message:
      'Can you build a simple canvas drawing app where users can draw with a pen and eraser? We need it soon for a small team and want it to be clean and easy to use.',
    sampleReply:
      'Yes, please include undo/redo, a color picker, brush size slider, and PNG download. No login is needed for version 1 — everyone uses it on their own laptop browser. Target launch date is 25 January.'
  },
  {
    id: 'bakery',
    label: 'Modern Business Website',
    projectType: 'Business / Marketing Website',
    message:
      'Build a modern website quickly for our local bakery. Visitors should see our menu and contact us. Budget is tight so keep it simple and professional.',
    sampleReply:
      'We need 3 pages: Home, Menu, and Contact. Contact messages can go straight to our WhatsApp number. Our budget is around ₹15,000 and we already have a logo and menu photos on Google Drive.'
  }
];

export const PROJECT_TYPES = [
  'Auto-detect',
  'E-commerce Store',
  'Canvas / Drawing App',
  'Business / Marketing Website',
  'Web App / Custom Software'
];

export const WORKFLOW_STAGES = [
  { id: 1, title: 'Enter Idea', desc: 'Paste client message' },
  { id: 2, title: 'Understand', desc: 'Split clear vs. vague' },
  { id: 3, title: 'Find Gaps', desc: 'Spot missing details' },
  { id: 4, title: 'Questions', desc: 'Rank what to ask' },
  { id: 5, title: 'Organize', desc: 'Deliverables & scope' },
  { id: 6, title: 'Finalize', desc: 'Edit, copy & export' }
];