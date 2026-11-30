import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import heroImage from "@/assets/hero-candles.jpg";
import collection1 from "@/assets/collection-1.jpg";
import collection2 from "@/assets/collection-2.jpg";
import collection3 from "@/assets/collection-3.jpg";
import { Heart, Sparkles, Gift, Star } from "lucide-react";

const Home = () => {
  const testimonials = [
    {
      name: "Amira S.",
      text: "Des bougies magnifiques pour mon mariage. L'attention aux détails est incroyable !",
      rating: 5,
    },
    {
      name: "Yasmine M.",
      text: "Parfait pour un cadeau personnalisé. Ma mère a adoré son bouquet de bougies !",
      rating: 5,
    },
    {
      name: "Leila K.",
      text: "Qualité exceptionnelle et service au top. Je recommande vivement DolceCandela.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />
        </div>
        
        <div className="relative z-10 text-center px-4">
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 text-foreground">
            DolceCandela
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-foreground/90 max-w-2xl mx-auto">
            Handcrafted candles that speak to your heart
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/collections">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Découvrir
              </Button>
            </Link>
            <Link to="/personnaliser">
              <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10">
                Personnaliser
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="border-none shadow-none bg-muted/50">
            <CardContent className="pt-6 text-center">
              <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl font-semibold mb-2">Fait avec Amour</h3>
              <p className="text-sm text-muted-foreground">
                Chaque bougie est créée à la main avec passion et attention aux détails
              </p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none bg-muted/50">
            <CardContent className="pt-6 text-center">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl font-semibold mb-2">Personnalisation</h3>
              <p className="text-sm text-muted-foreground">
                Créez une bougie unique qui raconte votre histoire personnelle
              </p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none bg-muted/50">
            <CardContent className="pt-6 text-center">
              <Gift className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl font-semibold mb-2">Cadeau Parfait</h3>
              <p className="text-sm text-muted-foreground">
                Idéal pour mariages, naissances, diplômes et toutes vos célébrations
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="font-serif text-4xl font-bold text-center mb-12">
            Featured Collections
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link to="/collections?type=simple">
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={collection2} 
                    alt="Bougies Simples"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="text-center p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">Bougies Simples</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Élégance minimaliste pour votre quotidien
                  </p>
                  <Button variant="outline" className="w-full">
                    Voir la Collection
                  </Button>
                </CardContent>
              </Card>
            </Link>

            <Link to="/collections?type=decorated">
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={collection3} 
                    alt="Bougies Décorées"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="text-center p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">Bougies Décorées</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Créations ornées pour une touche unique
                  </p>
                  <Button variant="outline" className="w-full">
                    Voir la Collection
                  </Button>
                </CardContent>
              </Card>
            </Link>

            <Link to="/collections?type=bouquet">
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={collection1} 
                    alt="Bouquets de Bougies"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="text-center p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">Bouquets de Bougies</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Arrangements floraux pour vos célébrations
                  </p>
                  <Button variant="outline" className="w-full">
                    Voir la Collection
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 container mx-auto px-4">
        <h2 className="font-serif text-4xl font-bold text-center mb-12">
          What Our Customers Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="bg-card">
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm mb-4 italic text-muted-foreground">
                  "{testimonial.text}"
                </p>
                <p className="text-sm font-semibold">{testimonial.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-4xl font-bold mb-6">
            Créez Votre Compte et Économisez
          </h2>
          <p className="text-lg text-muted-foreground mb-4 max-w-2xl mx-auto">
            Inscrivez-vous aujourd'hui et profitez de -10% sur toutes vos commandes
          </p>
          <p className="text-sm text-primary mb-8">
            ✨ Offres spéciales jusqu'à -15% pour nos membres fidèles
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/connexion">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Créer un Compte
              </Button>
            </Link>
            <Link to="/personnaliser">
              <Button size="lg" variant="outline">
                Commencer la Personnalisation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
