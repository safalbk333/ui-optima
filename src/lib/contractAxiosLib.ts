import type { AxiosInstance } from 'axios'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'
import { CONFIG } from 'src/global-config'

console.log('🚀 Contract Axios baseURL:', CONFIG.apiUrl)

// Direct Axios instances (used in dev)
const createDirectAxios = (baseURL: string): AxiosInstance => {
    const instance = axios.create({
        baseURL,
        timeout: 30000,
        headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': true,
        },
    })

    instance.interceptors.request.use(config => {
        const accessToken = window.localStorage.getItem('jwt_access_token')

        if (accessToken) {
            config.headers['Authorization'] = `Bearer ${accessToken}`

            try {
                const decoded: any = jwtDecode(accessToken)

                if (decoded?.schema) {
                    config.headers['x-tenant-id'] = decoded.schema
                }
            } catch (err: any) {
                console.error('Error on baseclient', err)
            }
        }

        return config
    })

    return instance
}

export const contractAxiosLib = createDirectAxios(
    CONFIG.apiUrl || 'http://localhost:3000'
)