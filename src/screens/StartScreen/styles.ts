import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    modeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1C1C1E',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
    },
    modeIcon: {
        fontSize: 20,
        marginRight: 8,
    },
    modeText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    chevron: {
        fontSize: 18,
        color: '#8E8E93',
        transform: [{ rotate: '90deg' }],
    },
    timeTextLeft: {
        color: '#888',
        fontSize: 10,
    },
    timeTextRight: {
        color: '#888',
        fontSize: 10,
    },
    welcomeContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
    },
})

export default styles;