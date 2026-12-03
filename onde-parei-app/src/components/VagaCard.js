import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { obterUrlsGoogleMaps } from '../utils/distancia';

export default function VagaCard({
  vaga,
  tituloSuperior,
  onAtivar,
  onExcluir,
  mostrarBotaoMapa = false,
  children,
}) {
  const abrirNoMaps = () => {
    const { pino } = obterUrlsGoogleMaps(vaga.latitude, vaga.longitude);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(pino, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(pino);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.topoCard}>
        {tituloSuperior ? (
          <View style={styles.statusPill}>
            <View style={styles.pontoVerde} />
            <Text style={styles.statusPillTexto}>{tituloSuperior}</Text>
          </View>
        ) : (
          <View style={styles.statusPillNeutro}>
            <Ionicons name="time-outline" size={12} color="#475569" />
            <Text style={styles.statusPillNeutroTexto}>HISTÓRICO</Text>
          </View>
        )}
        <Text style={styles.dataTexto}>{vaga.dataHora}</Text>
      </View>

      <View style={styles.tituloRow}>
        <View style={styles.iconeCarroBox}>
          <Ionicons name="car-sport" size={20} color="#2563EB" />
        </View>
        <Text style={styles.destaque}>{vaga.referencia}</Text>
      </View>

      <View style={styles.coordsContainer}>
        <View style={styles.coordItem}>
          <Text style={styles.coordLabel}>LATITUDE</Text>
          <Text style={styles.coordValor}>{vaga.latitude.toFixed(6)}</Text>
        </View>
        <View style={styles.divisorVertical} />
        <View style={styles.coordItem}>
          <Text style={styles.coordLabel}>LONGITUDE</Text>
          <Text style={styles.coordValor}>{vaga.longitude.toFixed(6)}</Text>
        </View>
      </View>

      {children}

      {onAtivar || onExcluir || mostrarBotaoMapa ? (
        <View style={styles.linhaAcoes}>
          {mostrarBotaoMapa ? (
            <TouchableOpacity
              style={styles.botaoMapaHistorico}
              onPress={abrirNoMaps}
              activeOpacity={0.8}
            >
              <Ionicons name="map-outline" size={14} color="#0F766E" />
              <Text style={styles.botaoMapaHistoricoTexto}>Google Maps</Text>
            </TouchableOpacity>
          ) : null}

          {onAtivar ? (
            <TouchableOpacity
              style={styles.botaoAtivar}
              onPress={onAtivar}
              activeOpacity={0.8}
            >
              <Ionicons name="navigate-outline" size={14} color="#1D4ED8" />
              <Text style={styles.botaoAtivarTexto}>Ativar</Text>
            </TouchableOpacity>
          ) : null}

          {onExcluir ? (
            <TouchableOpacity
              style={styles.botaoExcluir}
              onPress={onExcluir}
              activeOpacity={0.8}
            >
              <Ionicons name="trash-outline" size={14} color="#DC2626" />
              <Text style={styles.botaoExcluirTexto}>Excluir</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  topoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 6,
  },
  pontoVerde: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  statusPillTexto: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
    letterSpacing: 0.5,
  },
  statusPillNeutro: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  statusPillNeutroTexto: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 0.4,
  },
  dataTexto: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  iconeCarroBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  destaque: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  coordsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  coordItem: {
    flex: 1,
    alignItems: 'center',
  },
  divisorVertical: {
    width: 1,
    height: 26,
    backgroundColor: '#CBD5E1',
  },
  coordLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  coordValor: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#1E293B',
  },
  linhaAcoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  botaoMapaHistorico: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 9,
    gap: 4,
  },
  botaoMapaHistoricoTexto: {
    color: '#0F766E',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoAtivar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 9,
    gap: 4,
  },
  botaoAtivarTexto: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoExcluir: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 9,
    gap: 4,
  },
  botaoExcluirTexto: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
});
