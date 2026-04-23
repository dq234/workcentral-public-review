import { Card, CardContent } from "@/components/ui/card";

const clients = [
  { name: "ALX", logo: "/lovable-uploads/a5ab200d-0640-4f74-b745-1134c9f02803.png" },
  { name: "Tolaram Group", logo: "/lovable-uploads/f5d8d9ac-3b44-46a3-9e9b-a048d8958af0.png" },
  { name: "Lush Hair", logo: "/lovable-uploads/d987f14c-7dac-4660-bd91-fb7f3d5e4cb5.png" },
  { name: "Deltaque", logo: "/lovable-uploads/676762dd-fc3e-441e-8a8d-be03be3ff23b.png" },
  { name: "AppleCore", logo: "/lovable-uploads/437b28e9-9258-4ebe-a1c8-9c9c79a8bfa0.png" },
  { name: "3i Info Tech", logo: "/lovable-uploads/3i-logo.png" },
  { name: "First Bank Academy", logo: "/lovable-uploads/firstbank-logo.png" },
  { name: "Access Bank", logo: "/lovable-uploads/accessbank-logo.png" },
  { name: "Indomie", logo: "/lovable-uploads/indomie-logo.png" }
];

export const ClientShowcase = () => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Trusted by Leading Brands</h2>
        <p className="text-muted-foreground">
          Serving Nigeria's most innovative and ambitious companies
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 items-center justify-items-center">
            {clients.map((client) => (
              <div
                key={client.name}
                className="flex items-center justify-center p-4 group"
              >
                <div className="bg-white/80 rounded-lg flex items-center justify-center p-4 transform transition-all duration-300 ease-in-out hover:scale-110 hover:shadow-xl hover:bg-white group-hover:rotate-1 group-hover:-translate-y-1 grayscale hover:grayscale-0">
                  <img
                    src={client.logo}
                    alt={`${client.name} logo`}
                    className="w-28 h-14 object-contain"
                    onError={(e) => {
                      // Fallback to text if image doesn't load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<span class="text-sm font-semibold text-muted-foreground">${client.name}</span>`;
                      }
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
