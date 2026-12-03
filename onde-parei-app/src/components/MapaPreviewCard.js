import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { obterUrlsGoogleMaps } from '../utils/distancia';

export default function MapaPreviewCard({ latitude, longitude, referencia, onErro }) {
  const urls = obterUrlsGoogleMaps(latitude, longitude);

  const abrirLink = async (url) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.open(url, '_blank', 'noopener,noreferrer');
        return;
      }
      const suportado = await Linking.canOpenURL(url);
      if (suportado) {
        await Linking.openURL(url);
      } else if (onErro) {
        onErro('Não foi possível abrir o Google Maps neste dispositivo.');
      }
    } catch (e) {
      if (onErro) {
        onErro('Erro ao tentar abrir o Google Maps.');
      }
    }
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <View style={styles.iframeWrapper}>
          {React.createElement('iframe', {
            src: urls.embed,
            title: `Mapa de ${referencia}`,
            style: {
              width: '100%',
              height: '185px',
              border: '0',
              display: 'block',
            },
            loading: 'lazy',
            referrerPolicy: 'no-referrer-when-downgrade',
          })}
        </View>
      ) : (
        <View style={styles.mobileRadarCard}>
          <View style={styles.radarCirculoExterno}>
            <View style={styles.radarCirculoInterno}>
              <Ionicons name="location" size={24} color="#FFFFFF" />
            </View>
          </View>
          <View style={styles.radarInfo}>
            <Text style={styles.radarTitulo}>Ponto Marcado no Google Maps</Text>
            <Text style={styles.radarSub}>
              Toque abaixo para visualizar o pino ou iniciar a rota a pé até o carro.
            </Text>
          </View>
        </View>
      )}

      <View style={styles.botoesMapaRow}>
        <TouchableOpacity
          style={styles.botaoMapsPino}
          onPress={() => abrirLink(urls.pino)}
          activeOpacity={0.85}
        >
          <Ionicons name="map-outline" size={16} color="#1D4ED8" />
          <Text style={styles.botaoMapsPinoTexto}>Abrir no Google Maps</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoMapsRota}
          onPress={() => abrirLink(urls.rotaAPe)}
          activeOpacity={0.85}
        >
          <Ionicons name="walk-outline" size={16} color="#FFFFFF" />
          <Text style={styles.botaoMapsRotaTexto}>Rota a Pé</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  iframeWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#E2E8F0',
  },
  mobileRadarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 12,
  },
  radarCirculoExterno: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarCirculoInterno: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarInfo: {
    flex: 1,
  },
  radarTitulo: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E3A8A',
    marginBottom: 2,
  },
  radarSub: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  botoesMapaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  botaoMapsPino: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    gap: 6,
  },
  botaoMapsPinoTexto: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '800',
  },
  botaoMapsRota: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D4ED8',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    gap: 5,
  },
  botaoMapsRotaTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
