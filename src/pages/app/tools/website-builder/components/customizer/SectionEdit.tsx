
import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { WebsiteSettings } from '../../types';
import { Plus, Trash2 } from 'lucide-react';

interface SectionEditProps {
  elementId: string;
  settings: WebsiteSettings;
  onSettingsChange: (settings: Partial<WebsiteSettings>) => void;
}

const SectionEdit: React.FC<SectionEditProps> = ({
  elementId,
  settings,
  onSettingsChange
}) => {
  const updateHeroSection = (key: string, value: string) => {
    if (!settings.sections.hero) return;
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        hero: {
          ...settings.sections.hero,
          [key]: value
        }
      }
    });
  };

  const updateFeaturedProductsSection = (key: string, value: string) => {
    if (!settings.sections.featuredProducts) return;
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        featuredProducts: {
          ...settings.sections.featuredProducts,
          [key]: value
        }
      }
    });
  };

  const updateProductItem = (index: number, key: string, value: any) => {
    if (!settings.sections.featuredProducts) return;
    
    const updatedProducts = [...settings.sections.featuredProducts.products];
    updatedProducts[index] = {
      ...updatedProducts[index],
      [key]: key === 'price' ? parseFloat(value) : value
    };
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        featuredProducts: {
          ...settings.sections.featuredProducts,
          products: updatedProducts
        }
      }
    });
  };

  const updateTestimonialsSection = (key: string, value: string) => {
    if (!settings.sections.testimonials) return;
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        testimonials: {
          ...settings.sections.testimonials,
          [key]: value
        }
      }
    });
  };

  const updateTestimonialItem = (index: number, key: string, value: string) => {
    if (!settings.sections.testimonials) return;
    
    const updatedTestimonials = [...settings.sections.testimonials.testimonials];
    updatedTestimonials[index] = {
      ...updatedTestimonials[index],
      [key]: value
    };
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        testimonials: {
          ...settings.sections.testimonials,
          testimonials: updatedTestimonials
        }
      }
    });
  };

  const updateCTASection = (key: string, value: string) => {
    if (!settings.sections.cta) return;
    
    onSettingsChange({
      sections: {
        ...settings.sections,
        cta: {
          ...settings.sections.cta,
          [key]: value
        }
      }
    });
  };

  // Render editor for each section type
  switch (elementId) {
    case 'header':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Header Settings</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Logo URL</Label>
              <Input 
                value={settings.header.logo} 
                onChange={(e) => onSettingsChange({
                  header: { ...settings.header, logo: e.target.value }
                })}
                placeholder="https://example.com/logo.png" 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Navigation Links</Label>
              {settings.header.links.map((link, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input 
                    value={link.text}
                    onChange={(e) => {
                      const newLinks = [...settings.header.links];
                      newLinks[index] = { ...newLinks[index], text: e.target.value };
                      onSettingsChange({ header: { ...settings.header, links: newLinks } });
                    }}
                    placeholder="Link text"
                    className="flex-1"
                  />
                  <Input 
                    value={link.url}
                    onChange={(e) => {
                      const newLinks = [...settings.header.links];
                      newLinks[index] = { ...newLinks[index], url: e.target.value };
                      onSettingsChange({ header: { ...settings.header, links: newLinks } });
                    }}
                    placeholder="Link URL"
                    className="flex-1"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      const newLinks = settings.header.links.filter((_, i) => i !== index);
                      onSettingsChange({ header: { ...settings.header, links: newLinks } });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full mt-2"
                onClick={() => {
                  const newLinks = [...settings.header.links, { text: 'New Link', url: '/' }];
                  onSettingsChange({ header: { ...settings.header, links: newLinks } });
                }}
              >
                <Plus className="h-3 w-3 mr-1" /> Add Link
              </Button>
            </div>
          </div>
        </div>
      );
      
    case 'hero':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Hero Section</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Heading</Label>
              <Input 
                value={settings.sections.hero?.heading || ''} 
                onChange={(e) => updateHeroSection('heading', e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Subheading</Label>
              <Textarea 
                value={settings.sections.hero?.subheading || ''} 
                onChange={(e) => updateHeroSection('subheading', e.target.value)}
                rows={2} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Background Image URL</Label>
              <Input 
                value={settings.sections.hero?.backgroundImage || ''} 
                onChange={(e) => updateHeroSection('backgroundImage', e.target.value)}
                placeholder="https://example.com/image.jpg" 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={settings.sections.hero?.buttonText || ''} 
                onChange={(e) => updateHeroSection('buttonText', e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Button URL</Label>
              <Input 
                value={settings.sections.hero?.buttonUrl || ''} 
                onChange={(e) => updateHeroSection('buttonUrl', e.target.value)} 
              />
            </div>
          </div>
        </div>
      );
      
    case 'featuredProducts':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Featured Products Section</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Section Heading</Label>
              <Input 
                value={settings.sections.featuredProducts?.heading || ''} 
                onChange={(e) => updateFeaturedProductsSection('heading', e.target.value)} 
              />
            </div>
            
            <div className="mt-4">
              <Label className="mb-2 block">Products</Label>
              {settings.sections.featuredProducts?.products.map((product, index) => (
                <div key={product.id} className="p-3 border rounded-md mb-3">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Product Name</Label>
                      <Input 
                        value={product.name} 
                        onChange={(e) => updateProductItem(index, 'name', e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea 
                        value={product.description} 
                        onChange={(e) => updateProductItem(index, 'description', e.target.value)}
                        rows={2} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Price</Label>
                      <Input 
                        type="number" 
                        value={product.price} 
                        onChange={(e) => updateProductItem(index, 'price', e.target.value)} 
                        step="0.01"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input 
                        value={product.image} 
                        onChange={(e) => updateProductItem(index, 'image', e.target.value)} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
      
    case 'testimonials':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Testimonials Section</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Section Heading</Label>
              <Input 
                value={settings.sections.testimonials?.heading || ''} 
                onChange={(e) => updateTestimonialsSection('heading', e.target.value)} 
              />
            </div>
            
            <div className="mt-4">
              <Label className="mb-2 block">Testimonials</Label>
              {settings.sections.testimonials?.testimonials.map((testimonial, index) => (
                <div key={testimonial.id} className="p-3 border rounded-md mb-3">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input 
                        value={testimonial.name} 
                        onChange={(e) => updateTestimonialItem(index, 'name', e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Content</Label>
                      <Textarea 
                        value={testimonial.content} 
                        onChange={(e) => updateTestimonialItem(index, 'content', e.target.value)}
                        rows={3} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Avatar URL</Label>
                      <Input 
                        value={testimonial.avatar} 
                        onChange={(e) => updateTestimonialItem(index, 'avatar', e.target.value)} 
                        placeholder="https://example.com/avatar.jpg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
      
    case 'cta':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Call to Action Section</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Heading</Label>
              <Input 
                value={settings.sections.cta?.heading || ''} 
                onChange={(e) => updateCTASection('heading', e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Subheading</Label>
              <Textarea 
                value={settings.sections.cta?.subheading || ''} 
                onChange={(e) => updateCTASection('subheading', e.target.value)}
                rows={2} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={settings.sections.cta?.buttonText || ''} 
                onChange={(e) => updateCTASection('buttonText', e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Button URL</Label>
              <Input 
                value={settings.sections.cta?.buttonUrl || ''} 
                onChange={(e) => updateCTASection('buttonUrl', e.target.value)} 
              />
            </div>
          </div>
        </div>
      );
      
    case 'footer':
      return (
        <div className="space-y-4">
          <h3 className="font-medium">Footer Settings</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Copyright Text</Label>
              <Input 
                value={settings.footer.text} 
                onChange={(e) => onSettingsChange({
                  footer: { ...settings.footer, text: e.target.value }
                })} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Footer Links</Label>
              {settings.footer.links.map((link, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input 
                    value={link.text}
                    onChange={(e) => {
                      const newLinks = [...settings.footer.links];
                      newLinks[index] = { ...newLinks[index], text: e.target.value };
                      onSettingsChange({ footer: { ...settings.footer, links: newLinks } });
                    }}
                    placeholder="Link text"
                    className="flex-1"
                  />
                  <Input 
                    value={link.url}
                    onChange={(e) => {
                      const newLinks = [...settings.footer.links];
                      newLinks[index] = { ...newLinks[index], url: e.target.value };
                      onSettingsChange({ footer: { ...settings.footer, links: newLinks } });
                    }}
                    placeholder="Link URL"
                    className="flex-1"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      const newLinks = settings.footer.links.filter((_, i) => i !== index);
                      onSettingsChange({ footer: { ...settings.footer, links: newLinks } });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full mt-2"
                onClick={() => {
                  const newLinks = [...settings.footer.links, { text: 'New Link', url: '/' }];
                  onSettingsChange({ footer: { ...settings.footer, links: newLinks } });
                }}
              >
                <Plus className="h-3 w-3 mr-1" /> Add Link
              </Button>
            </div>
          </div>
        </div>
      );
      
    default:
      return (
        <div className="text-center py-8 text-muted-foreground">
          No editable content for this section
        </div>
      );
  }
};

export default SectionEdit;
