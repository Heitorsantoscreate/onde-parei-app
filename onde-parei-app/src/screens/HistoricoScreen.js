import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import VagaCard from '../components/VagaCard';

export default function HistoricoScreen({
  navigation,
  historico,
  onSelecionarVaga,
  onExcluirVaga,
}) {
  const ativarNovamente = (item) => {
    onSelecionarVaga(item);
    navigation.goBack();
  };

  return (
    <View style={styles.containerLista}>
      <View style={styles.resumoTopo}>
        <Text style={styles.tituloLista}>Vagas Registradas</Text>
        <View style={styles.contadorBadge}>
          <Text style={styles.contadorTexto}>{historico.length}</Text>
        </View>
      </View>
      <Text style={styles.subtitulo}>
        Abra qualquer registro direto no Google Maps, reative ou exclua.
      </Text>

      <FlatList
        data={historico}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
        ListEmptyComponent={
          <View style={styles.cardVazio}>
            <View style={styles.iconeVazio}>
              <Ionicons name="car-outline" size={26} color="#64748B" />
            </View>
            <Text style={styles.tituloVazio}>Nenhum registro ainda</Text>
            <Text style={styles.textoVazio}>
              Seu histórico está vazio. Salve uma vaga na tela principal para vê-la aqui.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <VagaCard
            vaga={item}
            mostrarBotaoMapa={true}
            onAtivar={() => ativarNovamente(item)}
            onExcluir={() => onExcluirVaga(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  containerLista: {
    padding: 18,
    backgroundColor: '#F1F5F9',
    flex: 1,
  },
  resumoTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tituloLista: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  contadorBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 12,
  },
  contadorTexto: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  subtitulo: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 16,
  },
  cardVazio: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 18,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconeVazio: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  tituloVazio: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  textoVazio: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
});
