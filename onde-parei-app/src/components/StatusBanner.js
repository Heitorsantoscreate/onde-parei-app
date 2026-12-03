import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function StatusBanner({ mensagem, tipo = 'info' }) {
  if (!mensagem) return null;

  const configuracao = {
    info: {
      fundo: '#EFF6FF',
      borda: '#3B82F6',
      texto: '#1E3A8A',
      icone: 'information-circle',
      corIcone: '#2563EB',
    },
    erro: {
      fundo: '#FEF2F2',
      borda: '#EF4444',
      texto: '#991B1B',
      icone: 'alert-circle',
      corIcone: '#DC2626',
    },
    sucesso: {
      fundo: '#ECFDF5',
      borda: '#10B981',
      texto: '#065F46',
      icone: 'checkmark-circle',
      corIcone: '#059669',
    },
  };

  const estiloAtual = configuracao[tipo] || configuracao.info;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: estiloAtual.fundo,
          borderColor: estiloAtual.borda,
        },
      ]}
    >
      <Ionicons
        name={estiloAtual.icone}
        size={20}
        color={estiloAtual.corIcone}
        style={styles.icone}
      />
      <Text style={[styles.bannerTexto, { color: estiloAtual.texto }]}>
        {mensagem}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 13,
    borderRadius: 14,
    marginBottom: 16,
    gap: 10,
  },
  icone: {
    marginTop: 1,
  },
  bannerTexto: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
});
