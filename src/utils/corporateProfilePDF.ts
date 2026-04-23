import jsPDF from 'jspdf';
import { LOCATIONS } from '@/config/locations';
import logoImage from '@/assets/workcentral-logo.jpg';

/**
 * Generate a professional corporate profile PDF with enhanced branding and market-leader quality
 */
export async function generateCorporateProfilePDF(): Promise<Blob> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  // Brand colors (RGB) - Using WorkCentral's yellow (#f7db15) and green (#4cc675)
  const brandYellow = { r: 247, g: 219, b: 21 };
  const brandGreen = { r: 76, g: 198, b: 117 };
  const brandBlack = { r: 19, g: 19, b: 19 };
  const brandGray = { r: 244, g: 244, b: 244 };
  const darkGray = { r: 30, g: 41, b: 59 };
  const lightGray = { r: 248, g: 250, b: 252 };
  const mediumGray = { r: 100, g: 116, b: 139 };

  // Helper function to add new page if needed
  const checkAddPage = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      addPageHeader();
      return true;
    }
    return false;
  };

  // Helper to add page header on new pages
  const addPageHeader = () => {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(mediumGray.r, mediumGray.g, mediumGray.b);
    pdf.text('WORKCENTRAL NIGERIA', margin, 12);
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.text('2025', pageWidth - margin, 12, { align: 'right' });
    pdf.setDrawColor(brandYellow.r, brandYellow.g, brandYellow.b);
    pdf.setLineWidth(1);
    pdf.line(margin, 15, pageWidth - margin, 15);
    yPosition = 25;
  };

  // ====================
  // COVER PAGE 
  // ====================
  
  // Full-page background with brand yellow
  pdf.setFillColor(brandYellow.r, brandYellow.g, brandYellow.b);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // Add green accent shapes
  pdf.setFillColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.circle(pageWidth - 30, 40, 25, 'F');
  pdf.setFillColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.circle(30, pageHeight - 40, 20, 'F');
  
  // Logo area - white rectangle
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(margin, 30, 60, 25, 3, 3, 'F');
  
  // Add logo image
  try {
    pdf.addImage(logoImage, 'JPEG', margin + 5, 35, 50, 15);
  } catch (error) {
    // Fallback to text if logo fails
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('WORKCENTRAL', margin + 30, 47, { align: 'center' });
  }
  
  // Main title
  pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
  pdf.setFontSize(32);
  pdf.setFont('helvetica', 'bold');
  const titleY = 90;
  pdf.text('WORKCENTRAL', pageWidth / 2, titleY, { align: 'center' });
  pdf.text('NIGERIA', pageWidth / 2, titleY + 14, { align: 'center' });
  
  // Subtitle
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Empowering Your Business,', pageWidth / 2, titleY + 35, { align: 'center' });
  pdf.text('Driving Your Success.', pageWidth / 2, titleY + 45, { align: 'center' });
  
  // Year badge
  pdf.setFillColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.roundedRect(pageWidth / 2 - 15, titleY + 60, 30, 12, 3, 3, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('2025', pageWidth / 2, titleY + 69, { align: 'center' });
  
  // Footer text
  pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'italic');
  const footerLines = pdf.splitTextToSize("Work Central's only existence is to make working easy. We make this happen through strategic partnership with top brands in our established market.", contentWidth - 40);
  pdf.text(footerLines, pageWidth / 2, pageHeight - 70, { align: 'center', maxWidth: contentWidth - 40 });
  
  // Division note
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('A DIVISION OF DELTAQUE NIGERIA', pageWidth / 2, pageHeight - 40, { align: 'center' });
  
  // Website
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFont('helvetica', 'bold');
  pdf.text('https://www.workcentral.space', pageWidth / 2, pageHeight - 25, { align: 'center' });
  
  // ====================
  // PAGE 2: ABOUT US
  // ====================
  pdf.addPage();
  yPosition = margin;
  addPageHeader();

  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text('About Us', margin, yPosition);
  yPosition += 12;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const aboutText = "Workcentral, Inc. is a pioneering force in delivering integrated business solutions that address the evolving demands of modern enterprises. Established with a commitment to excellence and innovation, we specialize in technology consulting, training and capacity building, office solutions, and marketing. Our goal is to empower businesses globally to realize their highest potential through advanced solutions and dedicated support.";
  const aboutLines = pdf.splitTextToSize(aboutText, contentWidth);
  pdf.text(aboutLines, margin, yPosition);
  yPosition += aboutLines.length * 6 + 15;

  // ====================
  // OUR VISION
  // ====================
  checkAddPage(45);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Vision', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const visionText = "To be the premier and most trusted partner for businesses worldwide, driving growth and innovation through our cutting-edge products and exceptional services. We envision a future where our clients lead their industries with our transformative solutions, setting new standards of excellence and performance.";
  const visionLines = pdf.splitTextToSize(visionText, contentWidth);
  pdf.text(visionLines, margin, yPosition);
  yPosition += visionLines.length * 6 + 15;

  // ====================
  // OUR MISSION
  // ====================
  checkAddPage(45);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Mission', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const missionText = "To deliver superior solutions and services that enhance business performance, drive growth, and create lasting value for our clients. Grounded in our commitment to integrity, quality, and continuous improvement, we strive to meet and exceed our clients' expectations at every turn, ensuring their success and satisfaction.";
  const missionLines = pdf.splitTextToSize(missionText, contentWidth);
  pdf.text(missionLines, margin, yPosition);
  yPosition += missionLines.length * 6 + 15;

  // ====================
  // OUR SOLUTIONS
  // ====================
  checkAddPage(70);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Solutions', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const solutionsIntro = "From helping you transform your Startup Idea to an actual Startup through Advisory and incorporation services, Workspace Planning and Design and Comprehensive Facility Management. To making business tools available to you such as Websites, Ecommerce Store, Payment Solutions and Business Management Software, Consulting, Design-thinking, Business Re-engineering, Operational Efficiency, Risk Compliance and Market Expansion efforts.";
  const solutionsLines = pdf.splitTextToSize(solutionsIntro, contentWidth);
  pdf.text(solutionsLines, margin, yPosition);
  yPosition += solutionsLines.length * 6 + 12;

  // Solution categories in boxes
  const solutions = [
    { title: 'OFFICE SOLUTIONS', color: brandYellow },
    { title: 'TECHNOLOGY SOLUTIONS', color: brandGreen },
    { title: 'CONSULTING SERVICES', color: brandYellow }
  ];

  const boxWidth = (contentWidth - 10) / 3;
  let boxX = margin;

  solutions.forEach((solution, index) => {
    pdf.setFillColor(solution.color.r, solution.color.g, solution.color.b);
    pdf.roundedRect(boxX, yPosition, boxWidth - 2, 15, 2, 2, 'F');
    
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    const titleLines = pdf.splitTextToSize(solution.title, boxWidth - 6);
    pdf.text(titleLines, boxX + (boxWidth - 2) / 2, yPosition + 9, { align: 'center' });
    
    boxX += boxWidth + 3;
  });

  yPosition += 25;

  // ====================
  // SERVICES DETAIL
  // ====================
  checkAddPage(100);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Services', margin, yPosition);
  yPosition += 10;

  const serviceCategories = [
    {
      category: 'Office Solutions',
      services: ['Serviced Offices (Lagos, PH, Abuja)', 'Virtual Offices (Lagos, PH, Abuja, USA)', 'Shared Offices / Coworking (Lagos, PH, Abuja)']
    },
    {
      category: 'Technology',
      services: ['Bespoke Software', 'Websites, Mobile & Web-Apps', 'System Integrator (SI)', 'CRM & ERP Solutions', 'Software As a Service (SaaS)', 'Ecommerce']
    },
    {
      category: 'Marketing',
      services: ['Social Media Handling', 'Campaigns', 'Digital Marketing Strategies', 'Brand Development', 'Market Intelligence and Research']
    },
    {
      category: 'Training & Capacity Building',
      services: ['Leadership Development Programs', 'Professional Skills Training', 'Custom Workshops and Seminars']
    },
    {
      category: 'Consulting',
      services: ['Business Re-engineering', 'Design-thinking', 'Operational Efficiency', 'Risk Compliance', 'Market Expansion', 'Incubation Services']
    }
  ];

  serviceCategories.forEach((cat, index) => {
    checkAddPage(35);
    
    // Category header
    pdf.setFillColor(brandGray.r, brandGray.g, brandGray.b);
    pdf.rect(margin, yPosition, contentWidth, 8, 'F');
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text(cat.category, margin + 3, yPosition + 5.5);
    yPosition += 10;

    // Services list
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    
    cat.services.forEach(service => {
      checkAddPage(6);
      pdf.setFillColor(brandGreen.r, brandGreen.g, brandGreen.b);
      pdf.circle(margin + 3, yPosition - 1.5, 0.8, 'F');
      pdf.text(service, margin + 7, yPosition);
      yPosition += 5;
    });
    
    yPosition += 3;
  });

  // ====================
  // OUR PEOPLE
  // ====================
  checkAddPage(70);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our People', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const peopleText = "At Workcentral, our people are the heart and soul of our vibrant community. We believe that it's the individuals who make a workplace truly exceptional. Our team comprises a diverse group of talented professionals who are passionate about creating an inclusive, innovative, and collaborative environment. With a robust team of over 14 dedicated professionals, Workcentral operates across multiple locations to better serve our clients and community. Our primary offices are located in Lagos, Abuja and Port Harcourt and satellite Delaware, USA.";
  const peopleLines = pdf.splitTextToSize(peopleText, contentWidth);
  pdf.text(peopleLines, margin, yPosition);
  yPosition += peopleLines.length * 6 + 12;

  // Leadership team
  const leaders = [
    { name: 'Sadiq Bello', title: 'Chief Executive Officer' },
    { name: 'Rasheed Bello', title: 'Chief Technical Officer' },
    { name: 'Micheal Soetan', title: 'Chief Operation Officer' }
  ];

  const leaderBoxWidth = (contentWidth - 10) / 3;
  let leaderX = margin;

  leaders.forEach(leader => {
    pdf.setFillColor(brandYellow.r, brandYellow.g, brandYellow.b);
    pdf.roundedRect(leaderX, yPosition, leaderBoxWidth - 2, 20, 2, 2, 'F');
    
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(leader.name, leaderX + (leaderBoxWidth - 2) / 2, yPosition + 8, { align: 'center' });
    
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    const titleLines = pdf.splitTextToSize(leader.title, leaderBoxWidth - 6);
    pdf.text(titleLines, leaderX + (leaderBoxWidth - 2) / 2, yPosition + 14, { align: 'center' });
    
    leaderX += leaderBoxWidth + 3;
  });

  yPosition += 30;

  // ====================
  // WHY CHOOSE US
  // ====================
  checkAddPage(80);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Why Choose Us', margin, yPosition);
  yPosition += 10;

  const whyChoose = [
    {
      title: 'Expertise & Experience',
      text: 'With a diverse team of industry experts, we bring extensive knowledge and experience to every project, ensuring top-tier solutions tailored to your needs.'
    },
    {
      title: 'Client-Centric Approach',
      text: 'We place our clients at the center of everything we do, working collaboratively to ensure our solutions align perfectly with their business goals and deliver tangible results.'
    },
    {
      title: 'Commitment to Innovation and Quality',
      text: 'We are dedicated to staying ahead of industry trends, providing innovative solutions that drive efficiency and growth. Our unwavering commitment to quality ensures exceptional value and satisfaction.'
    },
    {
      title: 'Global Reach with Local Insight',
      text: 'Our global presence enables us to serve businesses of all sizes across different regions, while our local insights ensure that our solutions are relevant and effective in diverse markets.'
    }
  ];

  whyChoose.forEach((item, index) => {
    checkAddPage(25);
    
    pdf.setFillColor(brandYellow.r, brandYellow.g, brandYellow.b);
    pdf.circle(margin + 3, yPosition + 2, 2, 'F');
    
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text(item.title, margin + 8, yPosition + 3);
    yPosition += 6;
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    const itemLines = pdf.splitTextToSize(item.text, contentWidth - 5);
    pdf.text(itemLines, margin + 8, yPosition);
    yPosition += itemLines.length * 5 + 5;
  });

  // ====================
  // OUR VALUES
  // ====================
  checkAddPage(80);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Core Values', margin, yPosition);
  yPosition += 10;

  const values = [
    {
      number: '01',
      title: 'Integrity',
      text: 'We uphold the highest standards of integrity in all our actions. We believe in doing what is right, not what is easy.'
    },
    {
      number: '02',
      title: 'Excellence',
      text: 'We strive for excellence in every project we undertake. Our commitment to quality and continuous improvement drives us to deliver superior results.'
    },
    {
      number: '03',
      title: 'Innovation',
      text: 'We embrace innovation to provide cutting-edge solutions. Our forward-thinking approach ensures that we stay ahead of the curve and deliver solutions that drive growth and efficiency.'
    },
    {
      number: '04',
      title: 'Collaboration',
      text: 'We believe in the power of teamwork and collaboration. By working together, we achieve greater results and create value for our clients and partners.'
    }
  ];

  values.forEach((value, index) => {
    checkAddPage(22);
    
    // Number badge
    pdf.setFillColor(brandYellow.r, brandYellow.g, brandYellow.b);
    pdf.roundedRect(margin, yPosition, 10, 8, 2, 2, 'F');
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(value.number, margin + 5, yPosition + 5.5, { align: 'center' });
    
    // Title
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.setFontSize(11);
    pdf.text(value.title, margin + 13, yPosition + 5);
    yPosition += 9;
    
    // Description
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    const valueLines = pdf.splitTextToSize(value.text, contentWidth - 13);
    pdf.text(valueLines, margin + 13, yPosition);
    yPosition += valueLines.length * 5 + 5;
  });

  // ====================
  // FRANCHISE OPPORTUNITY
  // ====================
  checkAddPage(70);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Franchise Opportunity: Work Boulevard', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const franchiseText = "Work Boulevard is the franchise division of Workcentral, Nigeria's premier coworking space provider. Building on over 5 years of operational excellence, we've created a proven franchise model that delivers exceptional returns while maintaining the highest standards of service and amenities.";
  const franchiseLines = pdf.splitTextToSize(franchiseText, contentWidth);
  pdf.text(franchiseLines, margin, yPosition);
  yPosition += franchiseLines.length * 6 + 12;

  // Franchise metrics
  const franchiseMetrics = [
    { label: 'Investment Range', value: '₦10M - ₦150M' },
    { label: 'Target ROI', value: '25-45%' },
    { label: 'Revenue Share', value: '60/40 in your favor' },
    { label: 'Time to Launch', value: '8-16 weeks' }
  ];

  const metricBoxWidth = (contentWidth - 6) / 2;
  let metricX = margin;
  let metricY = yPosition;

  franchiseMetrics.forEach((metric, index) => {
    if (index > 0 && index % 2 === 0) {
      metricY += 18;
      metricX = margin;
    }
    
    pdf.setFillColor(brandGray.r, brandGray.g, brandGray.b);
    pdf.rect(metricX, metricY, metricBoxWidth - 2, 16, 'F');
    
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(metric.label, metricX + (metricBoxWidth - 2) / 2, metricY + 6, { align: 'center' });
    
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(14);
    pdf.text(metric.value, metricX + (metricBoxWidth - 2) / 2, metricY + 12, { align: 'center' });
    
    metricX += metricBoxWidth + 2;
  });

  yPosition = metricY + 25;

  // ====================
  // LOCATIONS
  // ====================
  checkAddPage(60);
  
  pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Our Locations', margin, yPosition);
  yPosition += 10;

  const activeLocations = LOCATIONS.filter(loc => loc.status === 'full_operations');
  
  activeLocations.forEach((location, index) => {
    checkAddPage(18);
    
    pdf.setFillColor(brandGray.r, brandGray.g, brandGray.b);
    pdf.rect(margin, yPosition, contentWidth, 15, 'F');
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(brandGreen.r, brandGreen.g, brandGreen.b);
    pdf.text(location.name, margin + 3, yPosition + 6);
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    pdf.text(`${location.address}, ${location.city}, ${location.country}`, margin + 3, yPosition + 11);
    
    yPosition += 18;
  });
  
  yPosition += 5;

  // ====================
  // CONTACT PAGE
  // ====================
  checkAddPage(80);

  // Full-width green header
  pdf.setFillColor(brandGreen.r, brandGreen.g, brandGreen.b);
  pdf.rect(0, yPosition - 5, pageWidth, 35, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Contact Us', pageWidth / 2, yPosition + 8, { align: 'center' });
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Reach out to us via these channels or visit our website', pageWidth / 2, yPosition + 16, { align: 'center' });
  
  yPosition += 45;

  // Contact info boxes
  const contacts = [
    { icon: '📞', label: 'Phone', value: '+234 704 330 3377' },
    { icon: '📱', label: 'Phone', value: '+234 201 888 0236' },
    { icon: '✉️', label: 'Email', value: 'bookings@workcentral.ng' },
    { icon: '🌐', label: 'Website', value: 'www.workcentral.space' }
  ];

  const contactBoxWidth = (contentWidth - 6) / 2;
  let contactX = margin;
  let contactY = yPosition;

  contacts.forEach((contact, index) => {
    if (index > 0 && index % 2 === 0) {
      contactY += 20;
      contactX = margin;
    }
    
    pdf.setFillColor(brandYellow.r, brandYellow.g, brandYellow.b);
    pdf.roundedRect(contactX, contactY, contactBoxWidth - 2, 18, 2, 2, 'F');
    
    pdf.setTextColor(brandBlack.r, brandBlack.g, brandBlack.b);
    pdf.setFontSize(18);
    pdf.text(contact.icon, contactX + 5, contactY + 12);
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text(contact.label, contactX + 15, contactY + 8);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text(contact.value, contactX + 15, contactY + 14);
    
    contactX += contactBoxWidth + 2;
  });

  // Footer on all pages
  const totalPages = pdf.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    
    if (i === 1) continue; // Skip footer on cover page
    
    pdf.setFontSize(8);
    pdf.setTextColor(mediumGray.r, mediumGray.g, mediumGray.b);
    pdf.setFont('helvetica', 'normal');
    pdf.text(
      `WorkCentral Corporate Profile | Page ${i} of ${totalPages} | ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  return pdf.output('blob');
}

/**
 * Download corporate profile as PDF
 */
export async function downloadCorporateProfile(): Promise<void> {
  try {
    const pdfBlob = await generateCorporateProfilePDF();
    const url = URL.createObjectURL(pdfBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `WorkCentral-Corporate-Profile-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download corporate profile:', error);
    throw error;
  }
}

/**
 * Print corporate profile PDF
 */
export async function printCorporateProfile(): Promise<void> {
  try {
    const pdfBlob = await generateCorporateProfilePDF();
    const url = URL.createObjectURL(pdfBlob);
    
    const printWindow = window.open(url, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
        setTimeout(() => {
          printWindow.close();
          URL.revokeObjectURL(url);
        }, 1000);
      };
    }
  } catch (error) {
    console.error('Failed to print corporate profile:', error);
    throw error;
  }
}