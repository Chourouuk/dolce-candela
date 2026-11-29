import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import collection1 from "@/assets/collection-1.jpg";
import collection2 from "@/assets/collection-2.jpg";
import collection3 from "@/assets/collection-3.jpg";
import { useToast } from "@/hooks/use-toast";

const Collections = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const { toast } = useToast();
  const [customOrders, setCustomOrders] = useState<{[key: string]: string}>({});

  const user = JSON.parse(localStorage.getItem("dolce_user") || "null");
  const discountRate = user ? 0.10 : 0; // 10% discount for logged in users

  const products = [
    {
      id: "1",
      name: "Bouquet Rose Élégance",
      description: "Bouquet de bougies avec roses roses et crème",
      price: 85,
      image: collection1,
      category: "bouquet",
    },
    {
      id: "2",
      name: "Bougie Simple Vanille",
      description: "Bougie parfumée à la vanille, élégante et minimaliste",
      price: 35,
      image: collection2,
      category: "simple",
    },
    {
      id: "3",
      name: "Bougie Décorée Fleurs Dorées",
      description: "Bougie décorée avec fleurs séchées et touches dorées",
      price: 55,
      image: collection3,
      category: "decorated",
    },
    {
      id: "4",
      name: "Bouquet Célébration Bleue",
      description: "Arrangement spécial pour occasions uniques",
      price: 95,
      image: collection1,
      category: "bouquet",
    },
  ];

  const calculatePrice = (basePrice: number) => {
    const discounted = basePrice * (1 - discountRate);
    return {
      original: basePrice,
      final: discounted,
      hasDiscount: discountRate > 0
    };
  };

  const filteredProducts = type 
    ? products.filter(p => p.category === type)
    : products;

  const handleCustomOrder = (productId: string) => {
    const userStr = localStorage.getItem("dolce_user");

    const customization = customOrders[productId];
    if (!customization || customization.trim() === "") {
      toast({
        title: "Personnalisation vide",
        description: "Veuillez décrire votre commande personnalisée",
        variant: "destructive",
      });
      return;
    }

    const product = products.find(p => p.id === productId);
    
    const order = {
      id: Date.now().toString(),
      productId,
      productName: product?.name,
      customization,
      date: new Date().toISOString(),
      status: "pending",
    };

    if (userStr) {
      const userData = JSON.parse(userStr);
      const users = JSON.parse(localStorage.getItem("dolce_users") || "[]");
      const userIndex = users.findIndex((u: any) => u.id === userData.id);
      
      if (userIndex !== -1) {
        users[userIndex].orders = users[userIndex].orders || [];
        users[userIndex].orders.push(order);
        localStorage.setItem("dolce_users", JSON.stringify(users));
        localStorage.setItem("dolce_user", JSON.stringify(users[userIndex]));
      }
    } else {
      // Store order in localStorage for guest users
      const guestOrders = JSON.parse(localStorage.getItem("dolce_guest_orders") || "[]");
      guestOrders.push(order);
      localStorage.setItem("dolce_guest_orders", JSON.stringify(guestOrders));
    }

    toast({
      title: "Commande enregistrée",
      description: "Votre demande personnalisée a été envoyée !",
    });

    setCustomOrders({ ...customOrders, [productId]: "" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <h1 className="font-serif text-5xl font-bold text-center mb-4">
              Nos Collections
            </h1>
            <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-6">
              Découvrez nos créations artisanales uniques
            </p>
            {!user && (
              <div className="bg-primary text-primary-foreground p-4 rounded-lg text-center max-w-md mx-auto">
                <p className="font-semibold">💝 Créez un compte et économisez 10%</p>
                <p className="text-sm mt-1">Offres spéciales jusqu'à -15% pour nos membres</p>
              </div>
            )}
          </div>
        </section>

        <section className="py-16 container mx-auto px-4">
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <Link to="/collections">
              <Button variant={!type ? "default" : "outline"}>
                Toutes les Collections
              </Button>
            </Link>
            <Link to="/collections?type=simple">
              <Button variant={type === "simple" ? "default" : "outline"}>
                Bougies Simples
              </Button>
            </Link>
            <Link to="/collections?type=decorated">
              <Button variant={type === "decorated" ? "default" : "outline"}>
                Bougies Décorées
              </Button>
            </Link>
            <Link to="/collections?type=bouquet">
              <Button variant={type === "bouquet" ? "default" : "outline"}>
                Bouquets
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
                  <div className="mb-4">
                    {calculatePrice(product.price).hasDiscount ? (
                      <div>
                        <p className="text-sm text-muted-foreground line-through">{product.price} TND</p>
                        <p className="text-lg font-bold text-primary">
                          {calculatePrice(product.price).final.toFixed(0)} TND 
                          <span className="text-sm text-green-600 ml-2">(-10%)</span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-lg font-bold text-primary">{product.price} TND</p>
                    )}
                  </div>
                  {!user && (
                    <div className="bg-primary/10 p-2 rounded text-xs text-center mb-3">
                      💝 Créez un compte pour -10% sur tous vos achats!
                    </div>
                  )}
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full mb-2">
                        Personnaliser cette création
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[525px]">
                      <DialogHeader>
                        <DialogTitle className="font-serif">Personnaliser votre commande</DialogTitle>
                        <DialogDescription>
                          Décrivez comment vous souhaitez personnaliser {product.name}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor={`custom-${product.id}`}>
                            Vos préférences (couleurs, taille, message, etc.)
                          </Label>
                          <Textarea
                            id={`custom-${product.id}`}
                            placeholder="Ex: Je voudrais des roses blanches au lieu de roses, avec un message 'Félicitations' en doré..."
                            value={customOrders[product.id] || ""}
                            onChange={(e) => setCustomOrders({ ...customOrders, [product.id]: e.target.value })}
                            rows={6}
                          />
                        </div>
                        <Button 
                          onClick={() => handleCustomOrder(product.id)}
                          className="w-full"
                        >
                          Envoyer ma demande
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button className="w-full">
                    Ajouter au panier
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Collections;
