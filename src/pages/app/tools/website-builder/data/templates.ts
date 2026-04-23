import { WebsiteTemplate } from '../types/templates';

export const ENHANCED_TEMPLATES: WebsiteTemplate[] = [
  {
    id: 'modern-business',
    name: 'Modern Business',
    description: 'Clean and professional template perfect for corporate websites',
    category: 'business',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: false,
    tags: ['professional', 'corporate', 'clean', 'modern'],
    layout: {
      header: {
        id: 'header-1',
        type: 'header',
        name: 'Navigation Header',
        content: {
          title: 'Your Company',
          items: [
            { text: 'Home', url: '#home' },
            { text: 'About', url: '#about' },
            { text: 'Services', url: '#services' },
            { text: 'Contact', url: '#contact' }
          ],
          buttons: [{ text: 'Get Started', variant: 'primary', action: '#contact' }]
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          textColor: 'hsl(var(--foreground))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-1',
        type: 'hero',
        name: 'Hero Section',
        content: {
          title: 'Transform Your Business Today',
          subtitle: 'Leading the way in innovation',
          description: 'We help businesses grow and succeed in the digital age with cutting-edge solutions and expert guidance.',
          image: '/api/placeholder/600/400',
          buttons: [
            { text: 'Learn More', variant: 'primary', action: '#about' },
            { text: 'Watch Demo', variant: 'outline', action: '#demo' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          textColor: 'hsl(var(--foreground))',
          padding: '4rem 0',
          alignment: 'center'
        }
      },
      sections: [
        {
          id: 'about-1',
          type: 'about',
          name: 'About Section',
          content: {
            title: 'About Our Company',
            description: 'With over 10 years of experience, we have been helping businesses achieve their goals through innovative solutions and exceptional service.',
            image: '/api/placeholder/500/300',
            items: [
              { title: '500+', subtitle: 'Happy Clients' },
              { title: '10+', subtitle: 'Years Experience' },
              { title: '50+', subtitle: 'Projects Completed' }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--background))',
            padding: '4rem 0'
          }
        },
        {
          id: 'services-1',
          type: 'services',
          name: 'Services Section',
          content: {
            title: 'Our Services',
            description: 'Comprehensive solutions tailored to your business needs',
            layout: 'grid',
            columns: 3,
            items: [
              {
                title: 'Web Development',
                description: 'Custom websites and web applications',
                icon: 'Code'
              },
              {
                title: 'Digital Marketing',
                description: 'SEO, social media, and online advertising',
                icon: 'TrendingUp'
              },
              {
                title: 'Consulting',
                description: 'Strategic business and technology consulting',
                icon: 'Users'
              }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--muted))',
            padding: '4rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-1',
        type: 'footer',
        name: 'Footer Section',
        content: {
          title: 'Your Company',
          description: 'Building the future, one solution at a time.',
          items: [
            { text: 'Privacy Policy', url: '/privacy' },
            { text: 'Terms of Service', url: '/terms' },
            { text: 'Contact Us', url: '/contact' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted-foreground))',
          textColor: 'hsl(var(--muted))',
          padding: '2rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(222, 84%, 55%)',
      secondary: 'hsl(210, 40%, 95%)',
      accent: 'hsl(142, 76%, 36%)',
      background: 'hsl(0, 0%, 100%)',
      text: 'hsl(222, 84%, 5%)'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter'
    }
  },
  {
    id: 'creative-portfolio',
    name: 'Creative Portfolio',
    description: 'Showcase your creative work with this stunning portfolio template',
    category: 'portfolio',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: false,
    tags: ['creative', 'portfolio', 'artistic', 'modern'],
    layout: {
      header: {
        id: 'header-2',
        type: 'header',
        name: 'Minimal Header',
        content: {
          title: 'Jane Doe',
          items: [
            { text: 'Work', url: '#work' },
            { text: 'About', url: '#about' },
            { text: 'Contact', url: '#contact' }
          ]
        },
        styles: {
          backgroundColor: 'transparent',
          textColor: 'hsl(var(--foreground))',
          padding: '2rem 0'
        }
      },
      hero: {
        id: 'hero-2',
        type: 'hero',
        name: 'Creative Hero',
        content: {
          title: 'Creative Designer & Artist',
          subtitle: 'Bringing ideas to life',
          description: 'I create beautiful and functional designs that tell stories and solve problems.',
          image: '/api/placeholder/400/500'
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          padding: '6rem 0',
          alignment: 'left'
        }
      },
      sections: [
        {
          id: 'portfolio-1',
          type: 'portfolio',
          name: 'Portfolio Gallery',
          content: {
            title: 'Featured Work',
            layout: 'grid',
            columns: 3,
            items: [
              { title: 'Project 1', image: '/api/placeholder/400/300', category: 'Branding' },
              { title: 'Project 2', image: '/api/placeholder/400/300', category: 'Web Design' },
              { title: 'Project 3', image: '/api/placeholder/400/300', category: 'Photography' },
              { title: 'Project 4', image: '/api/placeholder/400/300', category: 'Branding' },
              { title: 'Project 5', image: '/api/placeholder/400/300', category: 'Web Design' },
              { title: 'Project 6', image: '/api/placeholder/400/300', category: 'Photography' }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--background))',
            padding: '4rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-2',
        type: 'footer',
        name: 'Simple Footer',
        content: {
          title: 'Let\'s work together',
          description: 'hello@janedoe.com',
          items: []
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '3rem 0',
          alignment: 'center'
        }
      }
    },
    colors: {
      primary: 'hsl(280, 100%, 70%)',
      secondary: 'hsl(45, 100%, 75%)',
      accent: 'hsl(340, 75%, 65%)',
      background: 'hsl(0, 0%, 98%)',
      text: 'hsl(0, 0%, 10%)'
    },
    fonts: {
      heading: 'Playfair Display',
      body: 'Source Sans Pro'
    }
  },
  {
    id: 'ecommerce-store',
    name: 'Modern Store',
    description: 'Complete e-commerce template with product showcase and shopping features',
    category: 'ecommerce',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: true,
    tags: ['ecommerce', 'shopping', 'products', 'store'],
    layout: {
      header: {
        id: 'header-3',
        type: 'header',
        name: 'E-commerce Header',
        content: {
          title: 'ShopCo',
          items: [
            { text: 'Shop', url: '#shop' },
            { text: 'Categories', url: '#categories' },
            { text: 'About', url: '#about' },
            { text: 'Contact', url: '#contact' }
          ],
          buttons: [{ text: 'Cart (0)', variant: 'outline', action: '#cart' }]
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-3',
        type: 'hero',
        name: 'Store Hero',
        content: {
          title: 'Premium Quality Products',
          subtitle: 'New Collection 2024',
          description: 'Discover our latest collection of premium products designed for modern living.',
          image: '/api/placeholder/600/400',
          buttons: [
            { text: 'Shop Now', variant: 'primary', action: '#shop' },
            { text: 'View Collection', variant: 'outline', action: '#collection' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '4rem 0',
          alignment: 'center'
        }
      },
      sections: [
        {
          id: 'features-1',
          type: 'features',
          name: 'Store Features',
          content: {
            title: 'Why Choose Us',
            layout: 'grid',
            columns: 4,
            items: [
              { title: 'Free Shipping', description: 'On orders over $100', icon: 'Truck' },
              { title: '24/7 Support', description: 'Customer service', icon: 'HeadphonesIcon' },
              { title: 'Easy Returns', description: '30-day return policy', icon: 'RotateCcw' },
              { title: 'Secure Payment', description: 'Protected transactions', icon: 'Shield' }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--background))',
            padding: '4rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-3',
        type: 'footer',
        name: 'Store Footer',
        content: {
          title: 'ShopCo',
          description: 'Your trusted online store for premium products.',
          items: [
            { text: 'About Us', url: '/about' },
            { text: 'Privacy Policy', url: '/privacy' },
            { text: 'Shipping Info', url: '/shipping' },
            { text: 'Returns', url: '/returns' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted-foreground))',
          textColor: 'hsl(var(--muted))',
          padding: '3rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(24, 95%, 53%)',
      secondary: 'hsl(60, 9%, 95%)',
      accent: 'hsl(142, 71%, 45%)',
      background: 'hsl(0, 0%, 100%)',
      text: 'hsl(24, 95%, 3%)'
    },
    fonts: {
      heading: 'Poppins',
      body: 'Open Sans'
    }
  },
  {
    id: 'restaurant-deluxe',
    name: 'Restaurant Deluxe',
    description: 'Elegant restaurant template with menu showcase and reservations',
    category: 'restaurant',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: true,
    tags: ['restaurant', 'food', 'elegant', 'menu'],
    layout: {
      header: {
        id: 'header-4',
        type: 'header',
        name: 'Restaurant Header',
        content: {
          title: 'Bella Vista',
          items: [
            { text: 'Menu', url: '#menu' },
            { text: 'About', url: '#about' },
            { text: 'Events', url: '#events' },
            { text: 'Contact', url: '#contact' }
          ],
          buttons: [{ text: 'Reserve Table', variant: 'primary', action: '#reservation' }]
        },
        styles: {
          backgroundColor: 'hsla(0, 0%, 0%, 0.9)',
          textColor: 'hsl(var(--background))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-4',
        type: 'hero',
        name: 'Restaurant Hero',
        content: {
          title: 'Authentic Italian Cuisine',
          subtitle: 'Experience Fine Dining',
          description: 'Savor the finest Italian dishes crafted with passion and traditional recipes passed down through generations.',
          image: '/api/placeholder/800/500',
          buttons: [
            { text: 'View Menu', variant: 'primary', action: '#menu' },
            { text: 'Book Now', variant: 'outline', action: '#reservation' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(0, 0%, 5%)',
          textColor: 'hsl(var(--background))',
          padding: '6rem 0',
          alignment: 'center'
        }
      },
      sections: [
        {
          id: 'about-2',
          type: 'about',
          name: 'Restaurant Story',
          content: {
            title: 'Our Story',
            description: 'For over 30 years, Bella Vista has been serving authentic Italian cuisine in the heart of the city. Our family recipes and warm hospitality create an unforgettable dining experience.',
            image: '/api/placeholder/500/400'
          },
          styles: {
            backgroundColor: 'hsl(var(--background))',
            padding: '5rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-4',
        type: 'footer',
        name: 'Restaurant Footer',
        content: {
          title: 'Bella Vista',
          description: 'Authentic Italian dining experience',
          items: [
            { text: 'Location', url: '/location' },
            { text: 'Hours', url: '/hours' },
            { text: 'Private Events', url: '/events' },
            { text: 'Gift Cards', url: '/gifts' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(0, 0%, 10%)',
          textColor: 'hsl(var(--background))',
          padding: '3rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(14, 90%, 53%)',
      secondary: 'hsl(45, 15%, 95%)',
      accent: 'hsl(120, 30%, 40%)',
      background: 'hsl(45, 25%, 98%)',
      text: 'hsl(0, 0%, 15%)'
    },
    fonts: {
      heading: 'Cormorant Garamond',
      body: 'Lato'
    }
  },
  {
    id: 'blog-modern',
    name: 'Modern Blog',
    description: 'Clean and elegant blog template for content creators',
    category: 'blog',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: false,
    tags: ['blog', 'content', 'writing', 'clean'],
    layout: {
      header: {
        id: 'header-5',
        type: 'header',
        name: 'Blog Header',
        content: {
          title: 'My Blog',
          items: [
            { text: 'Home', url: '#home' },
            { text: 'Articles', url: '#articles' },
            { text: 'About', url: '#about' },
            { text: 'Contact', url: '#contact' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          textColor: 'hsl(var(--foreground))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-5',
        type: 'hero',
        name: 'Blog Hero',
        content: {
          title: 'Welcome to My Blog',
          subtitle: 'Thoughts, stories and ideas',
          description: 'Sharing insights on technology, design, and life.'
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          padding: '4rem 0',
          alignment: 'center'
        }
      },
      sections: [
        {
          id: 'features-2',
          type: 'features',
          name: 'Latest Posts',
          content: {
            title: 'Latest Articles',
            layout: 'grid',
            columns: 2,
            items: [
              { title: 'Getting Started with React', description: 'A comprehensive guide for beginners' },
              { title: 'Design Systems 101', description: 'Building consistent user interfaces' },
              { title: 'The Future of Web', description: 'Trends and predictions for 2024' }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--muted))',
            padding: '4rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-5',
        type: 'footer',
        name: 'Blog Footer',
        content: {
          title: 'My Blog',
          description: 'Thanks for reading!',
          items: [
            { text: 'Archive', url: '/archive' },
            { text: 'RSS Feed', url: '/rss' },
            { text: 'Newsletter', url: '/newsletter' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '2rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(195, 100%, 50%)',
      secondary: 'hsl(45, 100%, 95%)',
      accent: 'hsl(280, 100%, 70%)',
      background: 'hsl(0, 0%, 100%)',
      text: 'hsl(0, 0%, 10%)'
    },
    fonts: {
      heading: 'Merriweather',
      body: 'Open Sans'
    }
  },
  {
    id: 'agency-creative',
    name: 'Creative Agency',
    description: 'Bold and creative template for design agencies',
    category: 'agency',
    preview: '/api/placeholder/800/600',
    thumbnail: '/api/placeholder/300/200',
    isPremium: true,
    tags: ['agency', 'creative', 'design', 'bold'],
    layout: {
      header: {
        id: 'header-6',
        type: 'header',
        name: 'Agency Header',
        content: {
          title: 'Creative Studio',
          items: [
            { text: 'Work', url: '#work' },
            { text: 'Services', url: '#services' },
            { text: 'About', url: '#about' },
            { text: 'Contact', url: '#contact' }
          ],
          buttons: [{ text: 'Start Project', variant: 'primary', action: '#contact' }]
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          textColor: 'hsl(var(--foreground))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-6',
        type: 'hero',
        name: 'Agency Hero',
        content: {
          title: 'We Create Amazing Experiences',
          subtitle: 'Design & Development Agency',
          description: 'Transforming ideas into digital reality with creative design and cutting-edge development.',
          buttons: [
            { text: 'View Our Work', variant: 'primary', action: '#work' },
            { text: 'Get Quote', variant: 'outline', action: '#contact' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '6rem 0',
          alignment: 'center'
        }
      },
      sections: [
        {
          id: 'services-2',
          type: 'services',
          name: 'Our Services',
          content: {
            title: 'What We Do',
            layout: 'grid',
            columns: 3,
            items: [
              { title: 'Brand Identity', description: 'Creating memorable brand experiences' },
              { title: 'Web Design', description: 'Beautiful and functional websites' },
              { title: 'Development', description: 'Custom web applications' }
            ]
          },
          styles: {
            backgroundColor: 'hsl(var(--background))',
            padding: '4rem 0'
          }
        }
      ],
      footer: {
        id: 'footer-6',
        type: 'footer',
        name: 'Agency Footer',
        content: {
          title: 'Creative Studio',
          description: 'Let\'s create something amazing together.',
          items: [
            { text: 'Services', url: '/services' },
            { text: 'Portfolio', url: '/portfolio' },
            { text: 'Contact', url: '/contact' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--muted-foreground))',
          textColor: 'hsl(var(--muted))',
          padding: '3rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(330, 100%, 50%)',
      secondary: 'hsl(60, 100%, 95%)',
      accent: 'hsl(45, 100%, 50%)',
      background: 'hsl(0, 0%, 100%)',
      text: 'hsl(0, 0%, 10%)'
    },
    fonts: {
      heading: 'Montserrat',
      body: 'Source Sans Pro'
    }
  }
];