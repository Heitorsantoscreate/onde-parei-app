import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

import VagaAtualScreen from './src/screens/VagaAtualScreen';
import HistoricoScreen from './src/screens/HistoricoScreen';

// Configura a exibição da notificação mesmo com o aplicativo aberto em primeiro plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [telaAtual, setTelaAtual] = useState('VagaAtual');
  const [vagaAtual, setVagaAtual] = useState(null);
  const [historico, setHistorico] = useState([]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'Alertas de Estacionamento',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
  }, []);

  const navigation = {
    navigate: (nomeTela) => setTelaAtual(nomeTela),
    goBack: () => setTelaAtual('VagaAtual'),
  };

  const handleSalvarVaga = (novaVaga) => {
    setVagaAtual(novaVaga);
    setHistorico((listaAnterior) => [novaVaga, ...listaAnterior]);
  };

  const handleExcluirVaga = (id) => {
    setHistorico((listaAnterior) => listaAnterior.filter((item) => item.id !== id));
    if (vagaAtual && vagaAtual.id === id) {
      setVagaAtual(null);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1120" />

      <View style={styles.header}>
        {telaAtual === 'Historico' ? (
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
            <Text style={styles.textoVoltar}>Voltar</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.logoBox}>
            <Ionicons name="car-sport" size={22} color="#60A5FA" />
          </View>
        )}

        <View style={styles.headerTextos}>
          <Text style={styles.headerTitulo}>
            {telaAtual === 'VagaAtual' ? 'Onde Parei' : 'Histórico de Vagas'}
          </Text>
          <Text style={styles.headerSubtitulo}>
            {telaAtual === 'VagaAtual'
              ? 'Google Maps • GPS & Alertas'
              : 'Locais salvos anteriormente'}
          </Text>
        </View>

        <View style={styles.gpsBadge}>
          <View style={styles.gpsDot} />
          <Text style={styles.gpsBadgeTexto}>GPS</Text>
        </View>
      </View>

      {telaAtual === 'VagaAtual' ? (
        <VagaAtualScreen
          navigation={navigation}
          vagaAtual={vagaAtual}
          onSalvarVaga={handleSalvarVaga}
          totalHistorico={historico.length}
        />
      ) : (
        <HistoricoScreen
          navigation={navigation}
          historico={historico}
          onSelecionarVaga={setVagaAtual}
          onExcluirVaga={handleExcluirVaga}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    backgroundColor: '#0B1120',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 52,
    paddingBottom: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    paddingVertical: 7,
    paddingHorizontal: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    gap: 5,
  },
  textoVoltar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  headerTextos: {
    flex: 1,
  },
  headerTitulo: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headerSubtitulo: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  gpsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
  },
  gpsBadgeTexto: {
    color: '#6EE7B7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});