import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Personalize = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = JSON.parse(localStorage.getItem("dolce_user") || "null");
  const [formData, setFormData] = useState({
    occasion: "",
    colorPreference: "",
    size: "",
    scent: "",
    message: "",
    additionalNotes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const userStr = localStorage.getItem("dolce_user");
    
    const order = {
      id: Date.now().toString(),
      productId: "custom",
      productName: "Création Personnalisée",
      customization: JSON.stringify(formData),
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

      toast({
        title: "Demande envoyée",
        description: "Nous vous contacterons bientôt pour finaliser votre création avec votre réduction membre !",
      });
      navigate("/mon-compte");
    } else {
      const guestOrders = JSON.parse(localStorage.getItem("dolce_guest_orders") || "[]");
      guestOrders.push(order);
      localStorage.setItem("dolce_guest_orders", JSON.stringify(guestOrders));

      toast({
        title: "Demande envoyée",
        description: "Nous vous contacterons bientôt. Créez un compte pour économiser 10% !",
      });
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <Sparkles className="h-16 w-16 text-primary mx-auto mb-4" />
              <h1 className="font-serif text-5xl font-bold mb-4">
                Créez Votre Bougie Unique
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
                Chaque détail compte. Partagez votre vision et nous créerons une pièce qui vous ressemble
              </p>
              {user ? (
                <div className="bg-green-500 text-white p-4 rounded-lg max-w-md mx-auto">
                  <p className="font-semibold">✨ Vous bénéficiez de -10% en tant que membre</p>
                </div>
              ) : (
                <div className="bg-primary text-primary-foreground p-4 rounded-lg max-w-md mx-auto">
                  <p className="font-semibold">💝 Créez un compte pour -10% sur votre commande</p>
                  <p className="text-sm mt-1">Offres jusqu'à -15% pour nos membres fidèles</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="py-16 container mx-auto px-4 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-2xl">Formulaire de Personnalisation</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="occasion">Occasion *</Label>
                  <Select 
                    value={formData.occasion}
                    onValueChange={(value) => setFormData({ ...formData, occasion: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une occasion" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wedding">Mariage</SelectItem>
                      <SelectItem value="engagement">Fiançailles</SelectItem>
                      <SelectItem value="baby">Naissance</SelectItem>
                      <SelectItem value="graduation">Diplôme</SelectItem>
                      <SelectItem value="anniversary">Anniversaire</SelectItem>
                      <SelectItem value="home">Décoration Maison</SelectItem>
                      <SelectItem value="gift">Cadeau Personnel</SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="colorPreference">Préférence de Couleurs *</Label>
                  <Input
                    id="colorPreference"
                    placeholder="Ex: Rose poudré, blanc et doré"
                    value={formData.colorPreference}
                    onChange={(e) => setFormData({ ...formData, colorPreference: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="size">Taille *</Label>
                  <Select 
                    value={formData.size}
                    onValueChange={(value) => setFormData({ ...formData, size: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choisissez une taille" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Petite (1-3 bougies)</SelectItem>
                      <SelectItem value="medium">Moyenne (4-6 bougies)</SelectItem>
                      <SelectItem value="large">Grande (7-10 bougies)</SelectItem>
                      <SelectItem value="xlarge">Très Grande (10+ bougies)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scent">Parfum Souhaité</Label>
                  <Input
                    id="scent"
                    placeholder="Ex: Vanille, Lavande, Sans parfum..."
                    value={formData.scent}
                    onChange={(e) => setFormData({ ...formData, scent: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message à Ajouter (optionnel)</Label>
                  <Input
                    id="message"
                    placeholder="Ex: Félicitations, Avec Amour..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalNotes">Notes Supplémentaires</Label>
                  <Textarea
                    id="additionalNotes"
                    placeholder="Partagez tous les détails qui nous aideront à créer la bougie parfaite pour vous..."
                    rows={6}
                    value={formData.additionalNotes}
                    onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                  />
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    💡 <strong>Conseil :</strong> Plus vous nous donnez de détails, plus nous pourrons créer 
                    une pièce qui correspond exactement à vos attentes. N'hésitez pas à mentionner des 
                    inspirations, photos de référence, ou préférences spécifiques.
                  </p>
                </div>

                <Button type="submit" className="w-full" size="lg">
                  Envoyer ma Demande de Personnalisation
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Personalize;
