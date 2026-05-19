import { PawPrint, Phone, Mail, MapPin, Star, Scissors, Stethoscope, ShoppingBag, Heart, ArrowRight, Clock, CheckCircle, CalendarDays } from 'lucide-react';

interface Props {
  onLogin: () => void;
  onBookService: (serviceId?: string) => void;
}

const services = [
  {
    id: 'banho-tosa',
    icon: <Scissors size={24}/>,
    title: 'Banho & Tosa',
    desc: 'Serviço completo de higiene e estética para o seu pet, realizado por profissionais treinados.',
    price: 'A partir de R$ 45',
  },
  {
    id: 'consulta',
    icon: <Stethoscope size={24} />,
    title: 'Consulta Veterinária',
    desc: 'Acompanhamento da saúde do seu animal com veterinários experientes e dedicados.',
    price: 'A partir de R$ 120',
  },
  {
    id: 'petshop',
    icon: <ShoppingBag size={24} />,
    title: 'Pet Shop',
    desc: 'Ampla linha de rações, acessórios, brinquedos e produtos para a saúde do seu pet.',
    price: 'Consulte preços',
  },
  {
    id: 'vacinacao',
    icon: <Heart size={24} />,
    title: 'Vacinação',
    desc: 'Vacinas obrigatórias e opcionais com registro e controle do calendário vacinal.',
    price: 'A partir de R$ 80',
  },
];

const testimonials = [
  { name: 'Ana Lima', pet: 'Golden Retriever', text: 'Excelente atendimento! Meu cão adora vir aqui. Equipe super carinhosa e profissional.' },
  { name: 'Carlos Mendes', pet: 'Gato Persa', text: 'Melhor petshop da cidade. Meu gato fica lindo após cada tosa. Recomendo!' },
  { name: 'Mariana Silva', pet: 'Poodle', text: 'Serviço de alta qualidade e preço justo. Nunca vi minha cachorra tão feliz!' },
];

export default function PublicHome({ onLogin, onBookService }: Props) {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center">
              <PawPrint size={20} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">PetShop</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#servicos" className="hover:text-emerald-600 transition-colors">Serviços</a>
            <a href="#sobre" className="hover:text-emerald-600 transition-colors">Sobre</a>
            <a href="#contato" className="hover:text-emerald-600 transition-colors">Contato</a>
          </div>
          <button
            onClick={onLogin}
            className="flex items-center gap-2 text-sm bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-medium transition-colors"
          >
            Área do Funcionário
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 pt-20 pb-28">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-emerald-100 rounded-full opacity-40 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-teal-100 rounded-full opacity-40 blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-6 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full mb-6">
              <Star size={12} className="fill-emerald-500 text-emerald-500" />
              Atendimento de excelência para o seu pet
            </div>
            <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
              Cuidamos do seu<br />
              <span className="text-emerald-500">melhor amigo</span><br />
              com amor
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed mb-8 max-w-lg">
              Oferecemos serviços completos de banho, tosa, consultas veterinárias e muito mais.
              Tudo que o seu pet precisa em um só lugar.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#agendamento"
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
              >
                Agendar Serviço <ArrowRight size={16} />
              </a>
              <a
                href="#servicos"
                className="flex items-center gap-2 border border-gray-200 hover:border-emerald-300 text-gray-700 hover:text-emerald-700 px-6 py-3 rounded-xl font-semibold transition-colors"
              >
                Ver Serviços
              </a>
            </div>
            <div className="flex items-center gap-6 mt-10">
              {[
                { n: '500+', l: 'Clientes' },
                { n: '1200+', l: 'Atendimentos' },
                { n: '5 anos', l: 'de experiência' },
              ].map(({ n, l }) => (
                <div key={l}>
                  <p className="text-2xl font-bold text-gray-900">{n}</p>
                  <p className="text-sm text-gray-400">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="servicos" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2">Nossos Serviços</p>
            <h2 className="text-3xl font-bold text-gray-900">Tudo para o bem-estar do seu pet</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map(s => (
              <div key={s.title} className="group p-6 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50 transition-all duration-300 flex flex-col">
                <div className="w-12 h-12 bg-emerald-50 group-hover:bg-emerald-500 rounded-xl flex items-center justify-center text-emerald-500 group-hover:text-white transition-all duration-300 mb-4">
                  {s.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-3">{s.desc}</p>
                <p className="text-sm font-semibold text-emerald-600 mb-4">{s.price}</p>
                <button
                  onClick={() => onBookService(s.id)}
                  className="mt-auto w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  <CalendarDays size={16} /> Agendar Serviço
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="sobre" className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2">Sobre Nós</p>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Dedicados ao cuidado e bem-estar animal</h2>
              <p className="text-gray-500 leading-relaxed mb-6">
                Há mais de 5 anos, nosso petshop oferece serviços de qualidade com uma equipe apaixonada por animais.
                Trabalhamos com produtos premium e técnicas modernas para garantir o melhor para o seu pet.
              </p>
              <ul className="space-y-3">
                {[
                  'Equipe qualificada e certificada',
                  'Produtos premium de alta qualidade',
                  'Ambiente seguro e confortável',
                  'Atendimento personalizado',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                    <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Dog"
                className="rounded-2xl object-cover w-full h-48"
              />
              <img
                src="https://images.pexels.com/photos/45201/kitty-cat-kitten-pet-45201.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Cat"
                className="rounded-2xl object-cover w-full h-48 mt-8"
              />
              <img
                src="https://images.pexels.com/photos/374906/pexels-photo-374906.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Grooming"
                className="rounded-2xl object-cover w-full h-48 -mt-8"
              />
              <img
                src="https://images.pexels.com/photos/1170986/pexels-photo-1170986.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Pet"
                className="rounded-2xl object-cover w-full h-48"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2">Depoimentos</p>
            <h2 className="text-3xl font-bold text-gray-900">O que nossos clientes dizem</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <div key={t.name} className="p-6 rounded-2xl border border-gray-100 bg-gray-50">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">"{t.text}"</p>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-400">Tutor de {t.pet}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contato" className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2">Contato</p>
            <h2 className="text-3xl font-bold text-gray-900">Fale conosco</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: <Phone size={20} />, label: 'Telefone', value: '(11) 9999-9999' },
              { icon: <Mail size={20} />, label: 'Email', value: 'contato@petshop.com' },
              { icon: <MapPin size={20} />, label: 'Endereço', value: 'Rua das Flores, 123' },
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center p-6 bg-white rounded-2xl border border-gray-100 text-center">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 mb-3">
                  {item.icon}
                </div>
                <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                <p className="text-sm font-semibold text-gray-800">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 p-6 bg-white rounded-2xl border border-gray-100 max-w-3xl mx-auto">
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-emerald-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Horário de Funcionamento</p>
                <p className="text-sm text-gray-500">Segunda a Sexta: 8h às 19h &nbsp;|&nbsp; Sábado: 8h às 17h &nbsp;|&nbsp; Domingo: Fechado</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="agendamento" className="py-20 bg-gradient-to-br from-emerald-500 to-teal-600">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Pronto para agendar?</h2>
          <p className="text-emerald-100 mb-8">Entre em contato conosco e agende o serviço ideal para o seu pet.</p>
          <a
            href="tel:(11)99999999"
            className="inline-flex items-center gap-2 bg-white text-emerald-600 font-semibold px-8 py-3 rounded-xl hover:bg-emerald-50 transition-colors"
          >
            <Phone size={16} /> Ligar agora
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <PawPrint size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold">PetShop</span>
          </div>
          <p className="text-sm">© 2024 PetShop. Todos os direitos reservados.</p>
          <button
            onClick={onLogin}
            className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Área do Funcionário
          </button>
        </div>
      </footer>
    </div>
  );
}
